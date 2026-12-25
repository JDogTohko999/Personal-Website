/*
  Who a turn of the wheel belongs to, for a map or globe that zooms on scroll inside a page.

  Each turn is the page's or the map's from start to finish. It is the page's while the map just
  passes under the cursor, or when the map is right out and is asked to go further. So zooming all
  the way out never tips over into scrolling the page, and the map never traps a scroll.

    const owner = wheelOwner(() => isRightOut);
    owner.isPages(event)   true: let the page have it
    owner.stop()           on unmount
*/
export default function wheelOwner(isRightOut) {
  let pageMoved = -1e9;
  let turned = -1e9;
  let forPage = false;
  const scrolled = () => { pageMoved = performance.now(); };
  window.addEventListener('scroll', scrolled, { passive: true });
  return {
    isPages(e) {
      const now = performance.now();
      const passing = now - pageMoved < 180;
      if (now - turned > 220) forPage = passing || (e.deltaY > 0 && isRightOut());
      else if (forPage && !passing && e.deltaY < 0) forPage = false;
      turned = now;
      return forPage && !e.ctrlKey; // ctrlKey: a trackpad pinch, always the map's
    },
    stop() { window.removeEventListener('scroll', scrolled); },
  };
}
