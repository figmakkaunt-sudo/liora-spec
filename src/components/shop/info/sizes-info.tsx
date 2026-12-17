import Link from 'next/link';

import { ContentTable } from '@/components/shop/content/content-table';
import { BRACELET_SIZES, RING_SIZES } from '@/shared/constants/catalog';
import { CATALOG_PATH } from '@/shared/constants/navigation';
import { STORE } from '@/shared/constants/store';
import { braceletWristRange, ringCircumferenceMm } from '@/shared/utils/sizes';

const MM = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const SIZE = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

/** Размеры колец и браслетов (TECH.md §4.10): таблицы и как измерить дома. */
export function SizesInfo() {
  return (
    <div className="prose-liora">
      <p>
        Российский размер кольца равен его <strong>внутреннему диаметру в миллиметрах</strong>:
        кольцо 17-го размера имеет диаметр 17 мм. Полуразмеры (16,5, 17,5) — шаг в полмиллиметра.
      </p>

      <h2>Размеры колец</h2>
      <ContentTable
        caption="Размеры колец LIORA: диаметр и окружность пальца"
        head={['Размер', 'Диаметр, мм', 'Окружность пальца, мм']}
        numeric={[1, 2]}
        rows={RING_SIZES.map((size) => ({
          key: String(size),
          cells: [SIZE.format(size), MM.format(size), MM.format(ringCircumferenceMm(size))],
        }))}
      />
      <p className="text-caption text-text-muted">
        Окружность — это диаметр, умноженный на число π ≈ 3,14. В каталоге есть кольца размеров{' '}
        {SIZE.format(Math.min(...RING_SIZES))}–{SIZE.format(Math.max(...RING_SIZES))}; если нужен
        другой, позвоните нам — подскажем, можно ли изготовить на заказ.
      </p>

      <h2>Как измерить палец дома</h2>
      <h3>Если есть кольцо, которое подходит</h3>
      <ol>
        <li>Положите кольцо на линейку или возьмите штангенциркуль.</li>
        <li>
          Измерьте <strong>внутренний</strong> диаметр — от края до края по внутренней стороне.
        </li>
        <li>Число в миллиметрах и есть размер: 17 мм — 17-й размер.</li>
      </ol>
      <h3>Нитью или полоской бумаги</h3>
      <ol>
        <li>Оберните палец в самом широком месте — у сустава: кольцо должно через него пройти.</li>
        <li>
          Отметьте место, где конец нити встретился с началом, и измерьте длину в миллиметрах.
        </li>
        <li>
          Найдите это число в столбце «Окружность пальца» или разделите его на 3,14 — получится
          диаметр, то есть размер.
        </li>
      </ol>
      <h3>Чтобы не ошибиться</h3>
      <ul>
        <li>
          Измеряйте вечером и при комнатной температуре: утром и на холоде пальцы тоньше, после
          тренировки — толще.
        </li>
        <li>Если результат оказался между размерами — выбирайте больший.</li>
        <li>
          Для широких колец (от 6 мм) берите на полразмера больше: широкое кольцо сидит плотнее.
        </li>
        <li>Измерьте 2–3 раза — нить легко перетянуть.</li>
      </ul>

      <h2>Размеры браслетов</h2>
      <p>
        Размер браслета — его длина в сантиметрах. Измерьте мягкой сантиметровой лентой (или нитью)
        обхват запястья над косточкой и <strong>прибавьте 1–2 см</strong>: плюс 1 см — браслет сидит
        ближе к руке, плюс 2 см — свободнее.
      </p>
      <ContentTable
        caption="Размеры браслетов LIORA по обхвату запястья"
        head={['Обхват запястья, см', 'Размер браслета, см']}
        numeric={[1]}
        rows={BRACELET_SIZES.map((size) => {
          const wrist = braceletWristRange(size);
          return {
            key: String(size),
            cells: [`${String(wrist.from)}–${String(wrist.to)}`, String(size)],
          };
        })}
      />

      <h2>Примерить в бутике</h2>
      <p>
        В бутике {STORE.name} ({STORE.addressLines.join(', ')}) размер измерят кольцомером за пару
        минут, а украшения можно примерить. Работаем {STORE.schedule.days.toLowerCase()},{' '}
        {STORE.schedule.hours}. Выбрать модель заранее можно в{' '}
        <Link href={CATALOG_PATH}>каталоге</Link>.
      </p>
    </div>
  );
}
