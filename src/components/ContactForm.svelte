<script lang="ts">
  interface Props {
    /** URL del servicio de formularios (Formspree u otro que acepte JSON). Sin ella, el formulario avisa. */
    endpoint?: string;
  }
  let { endpoint }: Props = $props();

  type Motivo = 'vacante' | 'proyecto';
  const textos: Record<Motivo, { label: string; ph: string }> = {
    vacante: { label: 'Cuéntame sobre el rol y el equipo', ph: 'Puesto, stack, modalidad y cómo es el equipo.' },
    proyecto: { label: 'Cuéntame qué necesitas construir', ph: 'Qué problema quieres resolver, para quién y para cuándo.' },
  };

  let motivo = $state<Motivo>('vacante');
  let nombre = $state('');
  let correo = $state('');
  let mensaje = $state('');
  let trampa = $state('');
  let tocado = $state(false);
  let estado = $state<'idle' | 'enviando' | 'ok' | 'error'>('idle');

  const errores = $derived({
    nombre: nombre.trim().length < 2 ? 'Escribe tu nombre.' : '',
    correo: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim()) ? '' : 'Revisa tu correo, parece incompleto.',
    mensaje: mensaje.trim().length < 20 ? 'Cuéntame un poco más (mínimo 20 caracteres).' : '',
  });
  const valido = $derived(!errores.nombre && !errores.correo && !errores.mensaje);

  async function enviar(e: SubmitEvent) {
    e.preventDefault();
    tocado = true;
    if (!valido || estado === 'enviando') return;
    if (trampa) {
      estado = 'ok';
      return;
    }
    if (!endpoint) {
      estado = 'error';
      return;
    }
    estado = 'enviando';
    try {
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          motivo: motivo === 'vacante' ? 'Vacante' : 'Proyecto',
          nombre: nombre.trim(),
          email: correo.trim(),
          mensaje: mensaje.trim(),
          _subject: `Portafolio · ${motivo === 'vacante' ? 'Vacante' : 'Proyecto'} de ${nombre.trim()}`,
        }),
      });
      estado = r.ok ? 'ok' : 'error';
      if (r.ok) {
        nombre = correo = mensaje = '';
        tocado = false;
      }
    } catch {
      estado = 'error';
    }
  }
</script>

<form onsubmit={enviar} novalidate>
  <div class="seg" role="group" aria-label="Motivo del mensaje">
    <button type="button" aria-pressed={motivo === 'vacante'} onclick={() => (motivo = 'vacante')}>Tengo una vacante</button>
    <button type="button" aria-pressed={motivo === 'proyecto'} onclick={() => (motivo = 'proyecto')}>Tengo un proyecto</button>
  </div>

  <div class="row">
    <label class:bad={tocado && errores.nombre}>
      <span>Tu nombre</span>
      <input bind:value={nombre} name="nombre" autocomplete="name" aria-invalid={tocado && !!errores.nombre} />
      <small>{tocado ? errores.nombre : ''}</small>
    </label>
    <label class:bad={tocado && errores.correo}>
      <span>Tu correo</span>
      <input bind:value={correo} name="email" type="email" autocomplete="email" inputmode="email" aria-invalid={tocado && !!errores.correo} />
      <small>{tocado ? errores.correo : ''}</small>
    </label>
  </div>

  <label class:bad={tocado && errores.mensaje}>
    <span>{textos[motivo].label}</span>
    <textarea bind:value={mensaje} name="mensaje" rows="5" placeholder={textos[motivo].ph} aria-invalid={tocado && !!errores.mensaje}></textarea>
    <small>{tocado ? errores.mensaje : ''}</small>
  </label>

  <label class="trap" aria-hidden="true">
    No llenar<input bind:value={trampa} tabindex="-1" autocomplete="off" />
  </label>

  <div class="send">
    <button class="btn" type="submit" disabled={estado === 'enviando'}>
      {estado === 'enviando' ? 'Enviando…' : 'Enviar mensaje'}
      <span aria-hidden="true">→</span>
    </button>
    <p role="status" class:ok={estado === 'ok'} class:err={estado === 'error'}>
      {#if estado === 'ok'}
        Recibido. Te respondo a tu correo.
      {:else if estado === 'error'}
        No se pudo enviar. Inténtalo de nuevo o escríbeme por correo.
      {/if}
    </p>
  </div>
</form>

<style>
  form {
    display: grid;
    gap: 6px;
  }
  .seg {
    justify-self: start;
    display: inline-flex;
    gap: 4px;
    padding: 4px;
    margin-bottom: 22px;
    border-radius: 999px;
    background: rgb(236 235 230 / 0.06);
  }
  .seg button {
    min-height: 40px;
    padding: 0 16px;
    white-space: nowrap;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--mut);
    transition: background 0.3s, color 0.3s;
  }
  .seg button[aria-pressed='true'] {
    background: var(--ink);
    color: var(--bg);
  }
  .row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }
  label {
    display: grid;
    gap: 6px;
    font-size: 14px;
    color: var(--mut);
  }
  input,
  textarea {
    width: 100%;
    font: inherit;
    font-size: 16px;
    color: var(--ink);
    background: rgb(236 235 230 / 0.04);
    border: 0;
    border-bottom: 1px solid rgb(236 235 230 / 0.22);
    border-radius: 6px 6px 0 0;
    padding: 14px 14px;
    transition: border-color 0.3s, background 0.3s;
  }
  textarea {
    resize: vertical;
    min-height: 140px;
  }
  textarea::placeholder {
    color: rgb(154 156 159 / 0.7);
  }
  input:focus,
  textarea:focus {
    outline: none;
    border-color: var(--ice);
    background: rgb(143 211 255 / 0.05);
  }
  .bad input,
  .bad textarea {
    border-color: var(--warm);
  }
  small {
    min-height: 1.4em;
    font-size: 13px;
    color: var(--warm);
  }
  .trap {
    position: absolute;
    left: -9999px;
  }
  .send {
    display: flex;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
    margin-top: 8px;
  }
  .send p {
    margin: 0;
    font-size: 14px;
  }
  .ok {
    color: var(--ice);
  }
  .err {
    color: var(--warm);
  }
  button[disabled] {
    opacity: 0.6;
    cursor: progress;
  }
  @media (max-width: 640px) {
    .row {
      grid-template-columns: 1fr;
      gap: 0;
    }
  }
</style>
