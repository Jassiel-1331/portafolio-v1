<script lang="ts">
  import type { Dict } from '../i18n/es';

  interface Props {
    /** URL del servicio de formularios (Formspree u otro que acepte JSON). Sin ella, el formulario avisa. */
    endpoint?: string;
    /** Textos del formulario en el idioma de la página. */
    t: Dict['form'];
  }
  let { endpoint, t }: Props = $props();

  type Motivo = 'vacante' | 'proyecto';
  const textos = $derived<Record<Motivo, { label: string; ph: string }>>({ vacante: t.jobMsg, proyecto: t.projectMsg });

  let motivo = $state<Motivo>('vacante');
  let nombre = $state('');
  let correo = $state('');
  let mensaje = $state('');
  let trampa = $state('');
  let tocado = $state(false);
  let estado = $state<'idle' | 'enviando' | 'ok' | 'error'>('idle');

  const errores = $derived({
    nombre: nombre.trim().length < 2 ? t.errName : '',
    correo: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim()) ? '' : t.errEmail,
    mensaje: mensaje.trim().length < 20 ? t.errMsg : '',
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
    const tipo = motivo === 'vacante' ? t.jobTag : t.projectTag;
    try {
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          motivo: tipo,
          nombre: nombre.trim(),
          email: correo.trim(),
          mensaje: mensaje.trim(),
          _subject: t.subject.replace('{tipo}', tipo).replace('{nombre}', nombre.trim()),
          // FormSubmit: correo en forma de tabla y respuesta directa al remitente.
          _template: 'table',
          _replyto: correo.trim(),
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
  <div class="seg" role="group" aria-label={t.reasonLabel}>
    <button type="button" aria-pressed={motivo === 'vacante'} onclick={() => (motivo = 'vacante')}>{t.job}</button>
    <button type="button" aria-pressed={motivo === 'proyecto'} onclick={() => (motivo = 'proyecto')}>{t.project}</button>
  </div>

  <div class="row">
    <label class:bad={tocado && errores.nombre}>
      <span>{t.name}</span>
      <input bind:value={nombre} name="nombre" autocomplete="name" aria-invalid={tocado && !!errores.nombre} />
      <small>{tocado ? errores.nombre : ''}</small>
    </label>
    <label class:bad={tocado && errores.correo}>
      <span>{t.email}</span>
      <input bind:value={correo} name="email" type="email" autocomplete="email" inputmode="email" aria-invalid={tocado && !!errores.correo} />
      <small>{tocado ? errores.correo : ''}</small>
    </label>
  </div>

  <label class:bad={tocado && errores.mensaje}>
    <span>{textos[motivo].label}</span>
    <textarea bind:value={mensaje} name="mensaje" rows="3" placeholder={textos[motivo].ph} aria-invalid={tocado && !!errores.mensaje}></textarea>
    <small>{tocado ? errores.mensaje : ''}</small>
  </label>

  <label class="trap" aria-hidden="true">
    {t.trap}<input bind:value={trampa} tabindex="-1" autocomplete="off" />
  </label>

  <div class="send">
    <button class="btn" type="submit" disabled={estado === 'enviando'}>
      {estado === 'enviando' ? t.sending : t.send}
    </button>
    <p role="status">
      {#if estado === 'ok'}
        {t.ok}
      {:else if estado === 'error'}
        {t.err}
      {/if}
    </p>
  </div>
</form>

<style>
  form {
    display: grid;
    gap: 4px;
    align-content: start;
  }
  .seg {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 24px;
    margin-bottom: 14px;
  }
  .seg button {
    min-height: 44px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--suave);
    font-size: clamp(19px, 1.6vw, 24px);
    font-weight: 500;
    font-stretch: 78%;
    letter-spacing: -0.02em;
    text-underline-offset: 7px;
    text-decoration-thickness: 2px;
    transition: font-stretch 0.45s var(--ease-out);
  }
  .seg button[aria-pressed='true'] {
    color: var(--tinta);
    font-stretch: 108%;
    text-decoration-line: underline;
  }
  .row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: clamp(20px, 2.6vw, 40px);
  }
  label {
    display: grid;
    font-size: 15px;
    color: var(--suave);
  }
  input,
  textarea {
    width: 100%;
    padding: 8px 0 10px;
    border: 0;
    border-bottom: 1.5px solid var(--tinta);
    border-radius: 0;
    background: none;
    color: var(--tinta);
    font: inherit;
    font-size: 18px;
    font-weight: 500;
  }
  textarea {
    resize: vertical;
    min-height: 84px;
    line-height: 1.4;
  }
  textarea::placeholder {
    color: var(--suave);
    font-weight: 360;
    opacity: 1;
  }
  input:focus,
  textarea:focus {
    outline: none;
    box-shadow: 0 2.5px 0 var(--tinta);
  }
  small {
    min-height: 1.6em;
    padding-top: 3px;
    font-size: 14px;
    font-weight: 600;
    color: var(--tinta);
  }
  .trap {
    position: absolute;
    left: -9999px;
  }
  .send {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 20px;
  }
  .send p {
    margin: 0;
    font-weight: 500;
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
  @media (prefers-reduced-motion: reduce) {
    .seg button {
      transition: none;
    }
  }
</style>
