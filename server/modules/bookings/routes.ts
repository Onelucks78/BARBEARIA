import { Router } from 'express';
import { loadDB, saveDB, calculateAvailableSlots } from '../../database.ts';
import { Agendamento, Cliente } from '../../../src/types.ts';
import { isSupabaseConfigured, serviceClient } from '../../shared/supabase.ts';
import { requireAuth, AuthRequest } from '../../shared/auth.ts';
import { validate } from '../../shared/validation.ts';
import { schemas } from '../../shared/schemas.ts';
import { adminBarbeiroId, resolverBarbeiroIdPublico, slugDoTenant } from '../../shared/tenant.ts';
import * as storage from '../../storage.ts';

// Reserva é decidida aqui: horário livre, criação e cancelamento passam pelo
// servidor; o cliente nunca escolhe preço nem disponibilidade.
export function createBookingsRoutes(): Router {
  const router = Router();

  // 3. Get Calculate Free Slots/Hours
  // Query params: data=YYYY-MM-DD, servico_id=ID, all=true|false
  router.get('/horarios-livres', validate(schemas.freeSlotsQuery, 'query'), async (req, res) => {
    try {
      const { data, servico_id, profissional_id, all } = req.query as {
        data: string; servico_id: string; profissional_id: string; all?: string;
      };
      // Tenant do deploy (BARBEIRO_SLUG); ?slug= só vale com ALLOW_SLUG_OVERRIDE.
      const slug = slugDoTenant(req);
      const slots = await storage.getAvailableSlots(slug, data, servico_id, profissional_id, all === 'true');
      res.json(slots);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao calcular horários disponíveis.' });
    }
  });

  // 4a. Get Bookings for a Logged Client
  // MORPH-004: antes só exigia e-mail/telefone na query — qualquer pessoa lia o
  // histórico de terceiros (nomes, telefones, observações). Agora exige login e
  // resolve a identidade do JWT; só o admin pode filtrar por query.
  router.get('/agendamentos/cliente', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { email, telefone } = req.query as { email?: string; telefone?: string };

      // Admin enxerga a própria barbearia; cliente enxerga o tenant do deploy.
      const barbeiroId = req.isAdmin ? adminBarbeiroId(req) : await resolverBarbeiroIdPublico(req);
      if (!barbeiroId) {
        return res.status(404).json({ error: 'Barbearia não encontrada.' });
      }

      let emailMatch = email;
      let telefoneDigits = telefone ? telefone.replace(/\D/g, '') : undefined;

      if (!req.isAdmin) {
        emailMatch = req.userEmail;
        telefoneDigits = undefined;
        // Puxa o telefone do próprio cadastro para achar agendamentos antigos
        // criados só com telefone (sem cliente_id ligado).
        if (isSupabaseConfigured() && req.userId) {
          const svc = serviceClient();
          if (svc) {
            const { data: me } = await svc
              .from('clientes').select('telefone')
              .eq('auth_user_id', req.userId)
              .eq('barbeiro_id', barbeiroId).maybeSingle();
            if (me?.telefone) telefoneDigits = String(me.telefone).replace(/\D/g, '');
          }
        }
      }

      if (!emailMatch && !telefoneDigits) {
        return res.status(400).json({ error: 'Parâmetro email ou telefone é obrigatório.' });
      }

      const bookings = await storage.listClientBookings(barbeiroId, emailMatch, telefoneDigits);
      res.json(bookings);
    } catch (error) {
      console.error('[GET /api/agendamentos/cliente]', error);
      res.status(500).json({ error: 'Erro ao buscar agendamentos do cliente.' });
    }
  });

  // 4. Create Booking from Guest/Client Flow
  router.post('/agendamentos', validate(schemas.createBooking), async (req: AuthRequest, res) => {
    try {
      const body = req.body as {
        servico_id: string;
        profissional_id: string;
        data: string;
        horario: string;
        nome_cliente: string;
        telefone_cliente: string;
        observacao?: string;
        cliente_id?: string;
        cliente_email?: string;
      };
      const slug = slugDoTenant(req);

      // Identidade decidida pelo servidor: sessão de cliente vem do JWT (o corpo
      // não escolhe quem paga plano); admin escolhe a ficha; visitante não tem
      // identidade confiável e nunca recebe preço de assinatura.
      const identity = req.isAdmin
        ? { isAdmin: true, authUserId: req.userId, email: req.userEmail }
        : (req.userId || req.userEmail)
          ? { authUserId: req.userId, email: req.userEmail }
          : undefined;

      if (isSupabaseConfigured()) {
        // Caminho novo: Supabase (EXCLUDE constraint + trigger financeiro)
        try {
          const novo = await storage.createBooking(slug, body, identity);
          return res.status(201).json(novo);
        } catch (err: any) {
          console.error('[POST /api/agendamentos]', err);
          const status = err.status || 500;
          return res.status(status).json({
            error: err.message || 'Erro ao registrar agendamento.',
            details: err.details || err.hint || undefined
          });
        }
      }

      // Caminho dev/preview: db.json (single-tenant: 'b-1' do seed)
      const db = loadDB();
      const barbeiroId = 'b-1';
      const ids = body.servico_id.includes(',') ? body.servico_id.split(',') : [body.servico_id];
      const uniqueIds = Array.from(new Set(ids));
      const selected_servicos = db.servicos.filter(s =>
        uniqueIds.includes(s.id) && s.ativo && s.barbeiro_id === barbeiroId
      );
      if (selected_servicos.length !== uniqueIds.length) {
        return res.status(400).json({ error: 'Serviço indisponível ou inexistente.' });
      }

      // Ficha do cliente: sessão resolve pelo JWT; admin escolhe pelo corpo;
      // visitante só vincula histórico pelo e-mail. Todo lookup filtra barbeiro_id.
      const sessaoCliente = !req.isAdmin && Boolean(req.userId || req.userEmail);
      const adminEscolhe = req.isAdmin === true;
      const emailSessao = req.userEmail ? req.userEmail.toLowerCase() : undefined;
      const emailCorpo = body.cliente_email ? body.cliente_email.toLowerCase() : undefined;

      let existing: Cliente | undefined;
      if (sessaoCliente) {
        existing = db.clientes.find(c =>
          c.barbeiro_id === barbeiroId && !!emailSessao && !!c.email && c.email.toLowerCase() === emailSessao
        );
      } else if (adminEscolhe) {
        existing = body.cliente_id
          ? db.clientes.find(c => c.barbeiro_id === barbeiroId && c.id === body.cliente_id)
          : undefined;
        if (!existing && emailCorpo) {
          existing = db.clientes.find(c =>
            c.barbeiro_id === barbeiroId && !!c.email && c.email.toLowerCase() === emailCorpo
          );
        }
      } else if (emailCorpo) {
        existing = db.clientes.find(c =>
          c.barbeiro_id === barbeiroId && !!c.email && c.email.toLowerCase() === emailCorpo
        );
      }

      // Preço de plano só quando a ficha foi resolvida pelo servidor (sessão ou
      // admin) e tem assinatura ativa desta barbearia. E-mail de corpo não basta.
      const podeUsarPlano = sessaoCliente || adminEscolhe;
      let isVip = false;
      let clientPlan = '';
      if (podeUsarPlano && existing && storage.isClientVip(existing.observacoes)) {
        isVip = true;
        clientPlan = storage.getClientPlan(existing.observacoes);
      }

      const totalPreco = selected_servicos.reduce((sum, s) => {
        if (isVip && storage.isServiceEligibleForPlan(s.nome, clientPlan)) {
          return sum + 0;
        }
        return sum + s.preco;
      }, 0);
      const totalDuracao = selected_servicos.reduce((sum, s) => sum + s.duracao_minutos, 0);

      const inicio_em = `${body.data}T${body.horario}:00`;
      const [h, m] = body.horario.split(':').map(Number);
      const fimMin = h * 60 + m + totalDuracao;
      const fimHhmm = `${String(Math.floor(fimMin/60)).padStart(2,'0')}:${String(fimMin%60).padStart(2,'0')}`;
      const fim_em = `${body.data}T${fimHhmm}:00`;

      const slots = calculateAvailableSlots(body.data, body.servico_id);
      if (!slots.includes(body.horario)) {
        return res.status(400).json({ error: 'Desculpe, este horário acabou de ser reservado.' });
      }

      let resolvedClienteId: string | null = existing ? existing.id : null;
      if (existing) {
        if (!existing.telefone && body.telefone_cliente) existing.telefone = body.telefone_cliente;
      } else {
        // Visitante só cria ficha com o e-mail informado (histórico); nunca concede plano.
        const emailParaFicha = sessaoCliente ? req.userEmail : body.cliente_email;
        if (emailParaFicha) {
          const novoCliente: Cliente = {
            id: `c-auto-${Date.now()}`,
            barbeiro_id: barbeiroId,
            nome: body.nome_cliente,
            telefone: body.telefone_cliente,
            email: emailParaFicha,
            data_nascimento: null,
            observacoes: 'Cliente auto-cadastrado via agendamento',
            ativo: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          db.clientes.push(novoCliente);
          resolvedClienteId = novoCliente.id;
        }
      }

      let highestNum = 0;
      db.agendamentos.forEach(a => {
        if (a.id && a.id.startsWith('#')) {
          const num = parseInt(a.id.slice(1), 10);
          if (!isNaN(num) && num > highestNum) highestNum = num;
        }
      });
      const bookingCodeId = `#${String(highestNum + 1).padStart(6, '0')}`;

      const novoAgendamento: Agendamento = {
        id: bookingCodeId,
        barbeiro_id: barbeiroId,
        profissional_id: body.profissional_id,
        servico_id: body.servico_id,
        cliente_id: resolvedClienteId,
        nome_cliente: body.nome_cliente,
        telefone_cliente: body.telefone_cliente,
        inicio_em, fim_em,
        status: 'agendado',
        preco_cobrado: totalPreco,
        observacao: body.observacao || '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      db.agendamentos.push(novoAgendamento);
      saveDB(db);
      res.status(201).json(novoAgendamento);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao registrar agendamento.' });
    }
  });

  // Cancel booking from client dashboard
  // MORPH-002: exige login e só permite cancelar os PRÓPRIOS agendamentos.
  // Antes era público e o código é sequencial (#000001...): um anônimo podia
  // iterar códigos e cancelar a agenda inteira (IDOR + BFLA).
  router.post('/agendamentos/:id/cancelar', requireAuth, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;

      if (isSupabaseConfigured()) {
        const svc = serviceClient()!;

        // Ficha do próprio cliente, resolvida pelo JWT — nunca por parâmetro.
        // Admin da barbearia vem com barbeiroId no token.
        let me: any = null;
        if (!req.isAdmin) {
          const { data: meAuth } = await svc
            .from('clientes').select('id, telefone, email, barbeiro_id')
            .eq('auth_user_id', req.userId).maybeSingle();
          if (meAuth) {
            me = meAuth;
          } else if (req.userEmail) {
            const { data: meEmail } = await svc
              .from('clientes').select('id, telefone, email, barbeiro_id')
              .eq('email', req.userEmail).maybeSingle();
            me = meEmail;
          }
        }

        // Busca e mutação são escopadas na barbearia do solicitante.
        const barbeiroId = req.isAdmin ? adminBarbeiroId(req) : me?.barbeiro_id;
        if (!barbeiroId) {
          return res.status(403).json({ error: 'Você só pode cancelar os seus próprios agendamentos.' });
        }

        let uuid = id;
        if (id.startsWith('#')) {
          const { data: row } = await svc.from('agendamentos').select('id')
            .eq('codigo', id).eq('barbeiro_id', barbeiroId).single();
          if (!row) return res.status(404).json({ error: 'Agendamento não encontrado.' });
          uuid = row.id;
        }

        // Admin da barbearia pode cancelar qualquer agendamento.
        if (!req.isAdmin) {
          const { data: booking } = await svc
            .from('agendamentos')
            .select('cliente_id, telefone_cliente')
            .eq('id', uuid).eq('barbeiro_id', barbeiroId)
            .maybeSingle();
          if (!booking) return res.status(404).json({ error: 'Agendamento não encontrado.' });

          const mePhone = me?.telefone ? String(me.telefone).replace(/\D/g, '') : '';
          const bookingPhone = booking.telefone_cliente ? String(booking.telefone_cliente).replace(/\D/g, '') : '';
          const owned = me && (
            booking.cliente_id === me.id ||
            (mePhone && bookingPhone && mePhone === bookingPhone)
          );
          if (!owned) {
            return res.status(403).json({ error: 'Você só pode cancelar os seus próprios agendamentos.' });
          }
        }

        const updated = await storage.updateBookingStatus(uuid, { status: 'cancelado' }, barbeiroId);
        if (!updated) return res.status(404).json({ error: 'Agendamento não encontrado.' });
        return res.json(updated);
      }

      // Fallback db.json
      const db = loadDB();
      const idx = db.agendamentos.findIndex(a => a.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Agendamento não encontrado.' });
      const original = db.agendamentos[idx];
      if (!req.isAdmin) {
        const cliente = db.clientes.find(c =>
          req.userEmail && c.email && c.email.toLowerCase() === req.userEmail.toLowerCase()
        );
        const mePhone = cliente?.telefone ? cliente.telefone.replace(/\D/g, '') : '';
        const bookingPhone = original.telefone_cliente ? original.telefone_cliente.replace(/\D/g, '') : '';
        const owned = (cliente && original.cliente_id === cliente.id) ||
          (mePhone && bookingPhone && mePhone === bookingPhone);
        if (!owned) {
          return res.status(403).json({ error: 'Você só pode cancelar os seus próprios agendamentos.' });
        }
      }
      original.status = 'cancelado';
      original.updated_at = new Date().toISOString();
      saveDB(db);
      res.json(original);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Erro ao cancelar agendamento.' });
    }
  });

  return router;
}
