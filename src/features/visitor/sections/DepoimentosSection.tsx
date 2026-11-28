import React from 'react';
import { motion } from 'motion/react';
import { Star } from 'lucide-react';

export default function DepoimentosSection() {
  const reviews = [
    {
      name: "Carlos Eduardo",
      text: "Melhor atendimento de Rio Verde! Encontrei meu barbeiro de confiança. Ambiente climatizado, pontualidade e o corte sempre fica exatamente como eu peço.",
      role: "Empresário"
    },
    {
      name: "Felipe Mendes",
      text: "Atendimento diferenciado. Não é só um corte de cabelo, é toda uma experiência. A toalha quente na barba faz toda a diferença para quem tem pele sensível.",
      role: "Advogado"
    },
    {
      name: "Ricardo Alves",
      text: "Eu tinha dificuldade em achar um lugar que acertasse o meu estilo. Na Detalhe, eles me deram uma consultoria antes de cortar. Resultado 100% aprovado.",
      role: "Engenheiro"
    }
  ];

  return (
    <section id="depoimentos" className="py-24 bg-card/40 border-y border-border scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 space-y-3">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-foreground">
            O que nossos clientes dizem
          </h2>
          <p className="text-muted-foreground text-base max-w-xl mx-auto font-light">
            Não acredite apenas em nós. Veja quem já transformou o visual conosco.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((review, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-card p-8 rounded-2xl border border-border/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex space-x-1 mb-6 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-muted-foreground italic mb-8 leading-relaxed text-sm">
                  "{review.text}"
                </p>
              </div>

              <div className="flex items-center pt-4 border-t border-border/60">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-serif font-bold text-xl border border-primary/30 shrink-0">
                  {review.name.charAt(0)}
                </div>
                <div className="ml-4">
                  <h4 className="text-foreground font-bold text-sm">{review.name}</h4>
                  <span className="text-muted-foreground text-xs font-medium">{review.role}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
