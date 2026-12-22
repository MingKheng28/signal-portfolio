/**
 * Runs in <head> before first paint, so the opening never flashes over a page
 * that is already visible. Homepage only, once per session, never for reduced
 * motion or links to a section.
 */
export const INTRO_SCRIPT = `try{if(location.pathname==='/'&&!location.hash&&!sessionStorage.getItem('signal-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.dataset.intro='on';sessionStorage.setItem('signal-intro','1')}}catch(e){}`;
