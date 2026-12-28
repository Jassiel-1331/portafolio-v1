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

  // El marco que contiene el formulario traza su borde según los campos que ya están completos.
  let formulario: HTMLFormElement;
  $effect(() => {
    const listos = Object.values(errores).filter((e) => !e).length;
    formulario.closest('[data-marco]')?.dispatchEvent(new CustomEvent('avance', { detail: estado === 'ok' ? 1 : listos / 3 }));
  });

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

<form bind:this={formulario} onsubmit={enviar} novalidate>
  <fieldset>
    <legend class="sr-only">{t.reasonLabel}</legend>
    <label><input type="radio" name="motivo" value="vacante" bind:group={motivo} />{t.job}</label>
    <label><input type="radio" name="motivo" value="proyecto" bind:group={motivo} />{t.project}</label>
  </fieldset>

  <div class="row">
    <label class="campo" class:bad={tocado && errores.nombre}>
      <span>{t.name}</span>
      <span class="caja"><input bind:value={nombre} name="nombre" autocomplete="name" aria-invalid={tocado && !!errores.nombre} /></span>
      <small>{tocado ? errores.nombre : ''}</small>
    </label>
    <label class="campo" class:bad={tocado && errores.correo}>
      <span>{t.email}</span>
      <span class="caja"><input bind:value={correo} name="email" type="email" autocomplete="email" inputmode="email" aria-invalid={tocado && !!errores.correo} /></span>
      <small>{tocado ? errores.correo : ''}</small>
    </label>
  </div>

  <label class="campo" class:bad={tocado && errores.mensaje}>
    <span>{textos[motivo].label}</span>
    <span class="caja"><textarea bind:value={mensaje} name="mensaje" rows="3" placeholder={textos[motivo].ph} aria-invalid={tocado && !!errores.mensaje}></textarea></span>
    <small>{tocado ? errores.mensaje : ''}</small>
  </label>

  <label class="trap" aria-hidden="true">
    {t.trap}<input bind:value={trampa} tabindex="-1" autocomplete="off" />
  </label>

  <div class="send">
    <button class="boton" type="submit" disabled={estado === 'enviando'}>
      {estado === 'enviando' ? t.sending : t.send}
    </button>
    <p class="nota" role="status">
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
    align-content: center;
    gap: 26px 24px;
    height: 100%;
    padding: clamp(28px, calc(0.58 * var(--u)), 64px);
  }
  fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 28px;
    margin: 0 0 8px;
    padding: 0;
    border: 0;
  }
  fieldset label {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    cursor: pointer;
  }
  input[type='radio'] {
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: var(--acento);
  }
  .row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 26px 24px;
  }
  .campo {
    display: block;
    font: var(--nota);
    font-weight: 600;
  }
  .campo :is(input, textarea) {
    display: block;
    width: 100%;
    padding: 12px 16px;
    border: 0;
    border-radius: 0;
    background: none;
    color: var(--tinta);
    font: var(--texto);
  }
  /* El tono va en la caja y no en el campo: con fondo propio, el formulario entraba con un tirón de 0,1 s en el scroll. */
  .caja {
    display: block;
    margin-top: 8px;
    background: var(--alta);
  }
  .campo textarea {
    min-height: 124px;
    resize: none;
  }
  .campo ::placeholder {
    color: var(--suave);
    opacity: 1;
  }
  .campo :is(input, textarea):focus {
    outline: none;
  }
  .caja:focus-within {
    outline: 2px solid var(--acento);
  }
  .bad .caja:not(:focus-within) {
    outline: 1px solid var(--error);
  }
  small {
    display: block;
    min-height: 1.6em;
    padding-top: 2px;
    font: var(--nota);
    font-size: 14px;
    color: var(--error);
  }
  /* Sin sacarlo de la pantalla: tan lejos se vuelve una capa aparte. */
  .trap {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    opacity: 0;
    pointer-events: none;
  }
  .send {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 20px;
    margin-top: 6px;
  }
  .send p {
    margin: 0;
  }
  button[disabled] {
    opacity: 0.6;
    cursor: progress;
  }
  @media (max-width: 640px) {
    form {
      padding: 24px 20px;
    }
    .row {
      grid-template-columns: 1fr;
    }
  }
</style>
