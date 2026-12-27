<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    url: string;
    children: Snippet;
  }

  let { url, children }: Props = $props();
</script>

<div class="frame">
  <div class="bar">
    <span class="dot"></span><span class="dot"></span><span class="dot"></span>
    <span class="url">{url}</span>
  </div>
  {@render children()}
</div>

<style>
  .frame {
    border-radius: 12px;
    background: #0f1114;
    border: 1px solid rgb(236 235 230 / 0.12);
    box-shadow:
      0 30px 50px -34px rgb(0 0 0 / 0.8),
      0 0 0 1px rgb(0 0 0 / 0.4);
    overflow: hidden;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 38px;
    padding: 0 14px;
    background: #15181c;
    border-bottom: 1px solid rgb(236 235 230 / 0.08);
  }
  .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #2a2e34;
  }
  .url {
    flex: 1;
    margin-left: 10px;
    height: 22px;
    border-radius: 6px;
    background: #0f1114;
    display: flex;
    align-items: center;
    padding: 0 10px;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--mut);
    overflow: hidden;
    white-space: nowrap;
  }
</style>
