import { formatBRL } from './format.ts';

// MORPH-008: escape de HTML para o comprovante de impressão (document.write).
// Nome/serviços/profissional vêm de input do usuário ou do banco — sem escape,
// um nome como `<img src=x onerror=...>` executaria na janela de impressão.
function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface PrintVoucherParams {
  voucherCode: string;
  nomeCliente: string;
  profissionalNome: string;
  servicesNames: string;
  dataLabel: string;
  horario: string;
  totalDuracao: number;
  totalPreco: number;
}

/**
 * Abre o comprovante de agendamento em nova janela e dispara a impressão.
 */
export function printVoucher({
  voucherCode,
  nomeCliente,
  profissionalNome,
  servicesNames,
  dataLabel,
  horario,
  totalDuracao,
  totalPreco
}: PrintVoucherParams) {
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(`
      <html>
        <head>
          <title>Comprovante - ${esc(voucherCode)}</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
              background-color: #ffffff;
              color: #1c1917;
              padding: 40px 24px;
              max-width: 420px;
              margin: 0 auto;
              border: 1px solid #e7e5e4;
              border-radius: 4px;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #c5a059;
              padding-bottom: 16px;
              margin-bottom: 20px;
            }
            .header h1 {
              font-family: Georgia, serif;
              font-size: 22px;
              font-style: ;
              margin: 0 0 4px 0;
              color: #0c0a09;
              font-weight: normal;
            }
            .header p {
              font-size: 10px;
              color: #78716c;
              margin: 0;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              font-weight: bold;
            }
            .voucher-id {
              font-family: monospace;
              text-align: center;
              font-size: 13px;
              font-weight: bold;
              background: #fafaf9;
              border: 1px dashed #d6b472;
              padding: 8px;
              margin-bottom: 24px;
              color: #c5a059;
              border-radius: 2px;
            }
            .details {
              font-size: 13px;
              line-height: 1.5;
            }
            .row {
              display: flex;
              justify-content: space-between;
              border-bottom: 1px solid #f5f5f4;
              padding: 8px 0;
            }
            .label {
              color: #78716c;
            }
            .value {
              font-weight: 600;
              color: #1c1917;
            }
            .total {
              border-top: 1.5px solid #1c1917;
              border-bottom: none;
              padding-top: 12px;
              font-size: 14px;
              margin-top: 8px;
            }
            .footer {
              text-align: center;
              margin-top: 32px;
              font-size: 11px;
              color: #a8a29e;
              font-style: ;
              line-height: 1.4;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Detalhe Barbearia</h1>
            <p>Comprovante de Agendamento</p>
          </div>
          <div class="voucher-id">VOUCHER: ${esc(voucherCode)}</div>
          <div class="details">
            <div class="row">
              <span class="label">Cliente:</span>
              <span class="value">${esc(nomeCliente)}</span>
            </div>
            <div class="row">
              <span class="label">Profissional:</span>
              <span class="value">${esc(profissionalNome)}</span>
            </div>
            <div class="row">
              <span class="label">Serviços:</span>
              <span class="value" style="text-align: right; max-width: 220px;">${esc(servicesNames)}</span>
            </div>
            <div class="row">
              <span class="label">Quando:</span>
              <span class="value">${esc(dataLabel)} às ${esc(horario)}h</span>
            </div>
            <div class="row">
              <span class="label">Duração:</span>
              <span class="value">${esc(totalDuracao)} minutos</span>
            </div>
            <div class="row total">
              <span class="label" style="font-weight: bold; color: #1c1917;">Valor total:</span>
              <span class="value" style="color: #c5a059; font-size: 16px;">${esc(formatBRL(totalPreco))}</span>
            </div>
          </div>
          <div class="footer">
            Agradecemos a sua preferência.<br>Nos vemos em livre na Detalhe Barbearia.
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  } else {
    window.print();
  }
}
