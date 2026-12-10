// Modelo de la app móvil del vendedor: arma un pedido, lo guarda sin señal y lo sincroniza con el ERP.
// Mientras nadie lo toca, su estado sale del progreso del scroll; al primer clic pasa a modo manual.
import { phoneCatalog, phoneClient, type Pedido } from './data';

export type Phase = 'armando' | 'en-cola' | 'enviando' | 'sincronizado';

const FIRST_ID = 1048;
const toOrder = (n: number, qty: number[], hora: string): Pedido => ({
  id: `PED-${n}`,
  client: phoneClient.name,
  zona: phoneClient.zona,
  origen: 'movil',
  estado: 'Nuevo',
  hora,
  lines: phoneCatalog.map((c, i) => ({ prod: c.prod, qty: qty[i], price: c.price })).filter((l) => l.qty > 0),
});

export class SyncModel {
  #getLocal: () => number;
  manual = $state(false);
  #phase = $state<Phase>('armando');
  #online = $state(false);
  #qty = $state<number[]>(phoneCatalog.map(() => 0));
  #seq = $state(FIRST_ID);
  sent = $state<Pedido[]>([]);
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(getLocal: () => number) {
    this.#getLocal = getLocal;
  }

  get local() {
    return this.#getLocal();
  }
  autoPhase = $derived.by<Phase>(() => {
    const l = this.local;
    return l < 0.32 ? 'armando' : l < 0.56 ? 'en-cola' : l < 0.78 ? 'enviando' : 'sincronizado';
  });
  autoQty = $derived(phoneCatalog.map((c, i) => (this.local > 0.04 + i * 0.08 ? c.qty : 0)));

  get phase() {
    return this.manual ? this.#phase : this.autoPhase;
  }
  get online() {
    return this.manual ? this.#online : this.local >= 0.56;
  }
  get qty() {
    return this.manual ? this.#qty : this.autoQty;
  }
  get id() {
    return `PED-${this.manual ? this.#seq : FIRST_ID}`;
  }
  get total() {
    return this.qty.reduce((s, q, i) => s + q * phoneCatalog[i].price, 0);
  }
  get units() {
    return this.qty.reduce((s, q) => s + q, 0);
  }
  /** Pedidos que ya llegaron al ERP desde el teléfono. */
  get synced(): Pedido[] {
    if (this.manual) return this.sent;
    return this.autoPhase === 'sincronizado' ? [toOrder(FIRST_ID, this.autoQty, '09:49')] : [];
  }

  #takeOver() {
    if (this.manual) return;
    this.#qty = [...this.autoQty];
    this.#phase = this.autoPhase;
    this.#online = this.local >= 0.56;
    if (this.autoPhase === 'sincronizado') this.sent = [toOrder(FIRST_ID, this.autoQty, '09:49')];
    // Un envío que iba a medias se completa.
    if (this.autoPhase === 'enviando') this.#schedule();
    this.manual = true;
  }

  #schedule() {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => {
      const n = this.sent.length;
      const hora = `09:${String(49 + n * 3).padStart(2, '0')}`;
      this.sent = [toOrder(this.#seq, this.#qty, hora), ...this.sent];
      this.#phase = 'sincronizado';
    }, 1400);
  }

  step(i: number, d: number) {
    this.#takeOver();
    if (this.#phase !== 'armando') return;
    this.#qty[i] = Math.max(0, Math.min(99, this.#qty[i] + d));
  }

  send() {
    this.#takeOver();
    if (this.#phase !== 'armando' || this.units === 0) return;
    if (this.#online) {
      this.#phase = 'enviando';
      this.#schedule();
    } else {
      this.#phase = 'en-cola';
    }
  }

  toggleSignal() {
    this.#takeOver();
    this.#online = !this.#online;
    if (this.#online && this.#phase === 'en-cola') {
      this.#phase = 'enviando';
      this.#schedule();
    }
    if (!this.#online && this.#phase === 'enviando') {
      clearTimeout(this.#timer);
      this.#phase = 'en-cola';
    }
  }

  restart() {
    this.#takeOver();
    if (this.#phase !== 'sincronizado') return;
    this.#seq = this.#seq + 1;
    this.#qty = phoneCatalog.map(() => 0);
    this.#phase = 'armando';
  }

  destroy() {
    clearTimeout(this.#timer);
  }
}
