import React, { useLayoutEffect, useRef } from 'react';

const PONTOS_IDENTIFICACAO = [
  {
    prefix: '',
    bold: 'Busca mais visibilidade no Google',
    suffix: ' para sua empresa na região.',
  },
  {
    prefix: '',
    bold: 'Não sabe o que melhorar no perfil',
    suffix: ' para atrair mais clientes.',
  },
  {
    prefix: '',
    bold: 'Precisa de orientação de um especialista',
    suffix: ' para agilizar os ajustes e buscar mais vendas.',
  },
  {
    prefix: '',
    bold: 'Perde tempo organizando as melhorias',
    suffix: ' e acompanhando o que falta fazer.',
  },
  {
    prefix: '',
    bold: 'Vê concorrentes aparecendo primeiro',
    suffix: ' e deseja comparar suas posições no Google.',
  },
  {
    prefix: '',
    bold: 'Gostaria de trocar experiências com empresários',
    suffix: ' sobre melhorias no Google.',
  },
];

interface SegmentoItem {
  icon: string;
  label: string;
}

const SEGMENTOS_OFICIAIS: SegmentoItem[] = [
  { icon: '🍽️', label: 'Restaurante' },
  { icon: '🍕', label: 'Pizzaria' },
  { icon: '☕', label: 'Cafeteria e padaria' },
  { icon: '🦷', label: 'Clínica odontológica' },
  { icon: '🩺', label: 'Médicos' },
  { icon: '🧳', label: 'Empresa de turismo' },
  { icon: '🧴', label: 'Clínica de estética' },
  { icon: '🛋️', label: 'Loja de móveis' },
  { icon: '🔧', label: 'Oficina mecânica' },
  { icon: '🚗', label: 'Concessionária' },
  { icon: '🔋', label: 'Mobilidade elétrica' },
  { icon: '🧱', label: 'Materiais de construção' },
  { icon: '🏨', label: 'Hotel e pousada' },
  { icon: '🔑', label: 'Chaveiro' },
  { icon: '💇', label: 'Salão e barbearia' },
  { icon: '🏠', label: 'Imobiliária' },
  { icon: '🚜', label: 'Aluguel de máquinas' },
  { icon: '💎', label: 'Joalheria' },
  { icon: '🏪', label: 'Comércio local' },
  { icon: '🛠️', label: 'Prestador de serviço' },
];

// Mobile (<= 767px): 10 linhas horizontais com 2 segmentos por linha
const SEGMENTOS_MOBILE_FILEIRAS: SegmentoItem[][] = Array.from({ length: 10 }, (_, i) =>
  SEGMENTOS_OFICIAIS.slice(i * 2, i * 2 + 2)
);

// Desktop (>= 768px): 6 linhas horizontais equilibradas (3 ou 4 segmentos por linha)
const SEGMENTOS_DESKTOP_FILEIRAS: SegmentoItem[][] = [
  SEGMENTOS_OFICIAIS.slice(0, 4),
  SEGMENTOS_OFICIAIS.slice(4, 7),
  SEGMENTOS_OFICIAIS.slice(7, 10),
  SEGMENTOS_OFICIAIS.slice(10, 13),
  SEGMENTOS_OFICIAIS.slice(13, 17),
  SEGMENTOS_OFICIAIS.slice(17, 20),
];

const MOBILE_COPIES_PER_HALF = 4;
const DESKTOP_COPIES_PER_HALF = 5;
const MAX_SEQUENCE_DURATION_SEC = 6;

const SegmentoPill: React.FC<{ item: SegmentoItem }> = ({ item }) => (
  <span className="inline-flex items-center shrink-0 whitespace-nowrap w-fit h-[38px] sm:h-[44px] px-3.5 sm:px-4 gap-2 sm:gap-2.5 rounded-full bg-white border border-neutral-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.06)] text-[13px] sm:text-[14.5px] font-semibold text-[#374151] font-sans leading-none select-none">
    <span aria-hidden="true" className="text-[15px] sm:text-[17px] leading-none shrink-0">
      {item.icon}
    </span>
    <span className="whitespace-nowrap">{item.label}</span>
  </span>
);

interface MarqueeRowProps {
  rowItems: SegmentoItem[];
  rowIndex: number;
  copiesPerHalf: number;
  registerRef: (el: HTMLDivElement | null) => void;
}

const MarqueeRow: React.FC<MarqueeRowProps> = ({
  rowItems,
  rowIndex,
  copiesPerHalf,
  registerRef,
}) => {
  const totalCopies = copiesPerHalf * 2;
  const defaultDuration = Number((copiesPerHalf * MAX_SEQUENCE_DURATION_SEC).toFixed(2));
  const delaySec = -Number(((rowIndex * 1.35) % defaultDuration).toFixed(2));

  return (
    <div className="nanet-icp-row-viewport py-[2px]">
      <div
        ref={registerRef}
        className="nanet-icp-track items-center"
        style={{
          animationDelay: `${delaySec}s`,
          animationDirection: 'normal',
          ['--nanet-icp-duration' as string]: `${defaultDuration}s`,
        }}
      >
        {Array.from({ length: totalCopies }, (_, copyIndex) => (
          <div
            key={copyIndex}
            aria-hidden={copyIndex > 0 ? true : undefined}
            className="flex flex-nowrap shrink-0 items-center gap-2.5 sm:gap-3 pr-2.5 sm:pr-3 whitespace-nowrap"
          >
            {rowItems.map((item) => (
              <SegmentoPill key={`${copyIndex}-${item.label}`} item={item} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

const SegmentosMarquee: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const desktopTrackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lastDurationsRef = useRef<Map<HTMLDivElement, number>>(new Map());

  useLayoutEffect(() => {
    const syncGroupDurations = (
      tracks: (HTMLDivElement | null)[],
      copiesPerHalf: number
    ) => {
      const measured: Array<{ el: HTMLDivElement; halfWidth: number; seqWidth: number }> = [];

      tracks.forEach((trackEl) => {
        if (!trackEl) return;
        const width = trackEl.getBoundingClientRect().width;
        if (width <= 0) return;
        const halfWidth = width / 2;
        const seqWidth = halfWidth / copiesPerHalf;
        measured.push({ el: trackEl, halfWidth, seqWidth });
      });

      if (measured.length === 0) return;

      const maxSeqWidth = Math.max(...measured.map((item) => item.seqWidth));
      const speedPxPerSec = maxSeqWidth / MAX_SEQUENCE_DURATION_SEC;
      if (speedPxPerSec <= 0) return;

      measured.forEach(({ el, halfWidth }) => {
        const nextDuration = Number((halfWidth / speedPxPerSec).toFixed(3));
        const prevDuration = lastDurationsRef.current.get(el);
        if (prevDuration === undefined || Math.abs(nextDuration - prevDuration) >= 0.05) {
          lastDurationsRef.current.set(el, nextDuration);
          el.style.setProperty('--nanet-icp-duration', `${nextDuration}s`);
        }
      });
    };

    const syncDurations = () => {
      syncGroupDurations(mobileTrackRefs.current, MOBILE_COPIES_PER_HALF);
      syncGroupDurations(desktopTrackRefs.current, DESKTOP_COPIES_PER_HALF);
    };

    syncDurations();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            syncDurations();
          })
        : null;

    if (resizeObserver && containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(syncDurations).catch(() => {});
    }

    window.addEventListener('resize', syncDurations);
    return () => {
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', syncDurations);
    };
  }, []);

  return (
    <div className="w-full mt-6 sm:mt-7 lg:mt-8">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 mb-3.5 sm:mb-4 text-center">
        <p className="text-[17px] sm:text-[18px] font-bold text-[#171717] font-sans leading-[1.4]">
          Ideal para negócios locais:
        </p>
      </div>

      <div
        ref={containerRef}
        className="relative w-full overflow-hidden py-1"
        aria-label="Segmentos atendidos pela Análise Algoritmo Mais"
      >
        {/* Esmaecimento suave nas extremidades esquerda e direita */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-16 lg:w-24 bg-gradient-to-r from-white via-white/80 to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-16 lg:w-24 bg-gradient-to-l from-white via-white/80 to-transparent z-10"
        />

        {/* Mobile (<= 767px): 10 linhas com 2 segmentos por linha, espaçamento vertical compacto (~6px) */}
        <div className="flex flex-col gap-[2px] md:hidden" data-carousel-variant="mobile">
          {SEGMENTOS_MOBILE_FILEIRAS.map((rowItems, rowIndex) => (
            <MarqueeRow
              key={`mobile-${rowIndex}`}
              rowItems={rowItems}
              rowIndex={rowIndex}
              copiesPerHalf={MOBILE_COPIES_PER_HALF}
              registerRef={(el) => {
                mobileTrackRefs.current[rowIndex] = el;
              }}
            />
          ))}
        </div>

        {/* Desktop (>= 768px): 6 linhas com 3 ou 4 segmentos por linha, espaçamento vertical compacto (~8px) */}
        <div className="hidden md:flex md:flex-col md:gap-[4px]" data-carousel-variant="desktop">
          {SEGMENTOS_DESKTOP_FILEIRAS.map((rowItems, rowIndex) => (
            <MarqueeRow
              key={`desktop-${rowIndex}`}
              rowItems={rowItems}
              rowIndex={rowIndex}
              copiesPerHalf={DESKTOP_COPIES_PER_HALF}
              registerRef={(el) => {
                desktopTrackRefs.current[rowIndex] = el;
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export const PublicoAlvo: React.FC = () => {
  return (
    <section
      id="para-quem-e"
      aria-label="Para quem é a Análise Estratégica"
      className="w-full py-12 sm:py-14 lg:py-16 bg-white border-b border-neutral-200/80 overflow-x-clip"
    >
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Título Principal */}
        <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-7 lg:mb-8">
          <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-tight text-[#171717] font-sans leading-tight">
            Essa análise é para sua empresa se você:
          </h2>
        </div>

        {/* Layout 2 Colunas no Desktop | Coluna única no Mobile */}
        <div className="max-w-[1020px] mx-auto grid grid-cols-1 lg:grid-cols-[336px_minmax(0,1fr)] gap-6 sm:gap-7 lg:gap-9 lg:items-center">
          
          {/* Coluna Esquerda: Imagem Original Preservada (~13% menor no desktop) */}
          <div className="w-full flex justify-center">
            <div className="w-full max-w-[310px] sm:max-w-[336px] lg:max-w-full mx-auto rounded-2xl overflow-hidden border border-neutral-200/80 bg-white shadow-xs p-1">
              <img
                src="https://res.cloudinary.com/nds7zozp/image/upload/f_auto,q_auto,w_480/v1792004746/pesquisa_google_gah03o.png"
                srcSet="https://res.cloudinary.com/nds7zozp/image/upload/f_auto,q_auto,w_360/v1792004746/pesquisa_google_gah03o.png 360w, https://res.cloudinary.com/nds7zozp/image/upload/f_auto,q_auto,w_480/v1792004746/pesquisa_google_gah03o.png 480w, https://res.cloudinary.com/nds7zozp/image/upload/f_auto,q_auto,w_768/v1792004746/pesquisa_google_gah03o.png 768w"
                sizes="(max-width: 640px) 310px, (max-width: 1024px) 336px, 336px"
                alt="Pesquisa no Google para negócios locais"
                width={480}
                height={360}
                referrerPolicy="no-referrer"
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-contain rounded-xl"
              />
            </div>
          </div>

          {/* Coluna Direita: 6 Pontos de Identificação centralizados verticalmente no desktop */}
          <div className="min-w-0 flex flex-col text-left">
            <div className="flex flex-col divide-y divide-neutral-200/70">
              {PONTOS_IDENTIFICACAO.map((item, idx) => (
                <div
                  key={idx}
                  className="py-3 sm:py-3.5 first:pt-0 last:pb-0 text-left"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className="text-[#16A34A] font-bold text-base sm:text-lg shrink-0 leading-snug mt-0.5 select-none"
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                    <p className="text-[17px] sm:text-[18px] text-[#4B5563] font-sans leading-[1.5]">
                      {item.prefix}
                      <strong className="font-bold text-[#171717]">
                        {item.bold}
                      </strong>
                      {'middle' in item && item.middle}
                      {'bold2' in item && (
                        <strong className="font-bold text-[#171717]">
                          {item.bold2}
                        </strong>
                      )}
                      {item.suffix}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Identificação dos Segmentos — Faixa Contínua em Largura Total (3 Fileiras) */}
      <SegmentosMarquee />

      {/* Filtro do Público — Bloco Discreto e Compacto preservado após a faixa */}
      <div className="max-w-[780px] mx-auto px-4 sm:px-6 lg:px-8 mt-6 sm:mt-7 lg:mt-8">
        <div className="p-3.5 sm:p-4 rounded-xl bg-[#F9FAFB] border border-neutral-200/80 text-left">
          <h4 className="font-bold text-[14px] text-[#374151] font-sans mb-2">
            Não é para sua empresa se:
          </h4>
          <ul className="text-[14px] text-[#6B7280] font-sans leading-relaxed">
            <li className="flex items-start gap-2">
              <span
                className="text-[#9CA3AF] font-bold text-sm leading-none shrink-0 mt-0.5 select-none"
                aria-hidden="true"
              >
                ✕
              </span>
              <span>Seus clientes não procuram seus produtos ou serviços no Google por cidade ou região.</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
};
