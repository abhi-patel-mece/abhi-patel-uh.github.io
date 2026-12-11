document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelectorAll('[data-category]').forEach(x=>x.hidden=b.dataset.filter!=='all'&&!x.dataset.category.split(' ').includes(b.dataset.filter));}));document.querySelectorAll('figure.optional').forEach(f=>{const i=f.querySelector('img');if(!i)return;i.addEventListener('load',()=>{f.hidden=false;});i.addEventListener('error',()=>{f.hidden=true;});i.loading='eager';if(i.dataset.src)i.src=i.dataset.src;if(i.complete&&i.naturalWidth>0)f.hidden=false;});const dlg=document.querySelector('dialog');if(dlg&&typeof dlg.showModal==='function'){document.querySelectorAll('[data-zoom]').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();const img=dlg.querySelector('img');img.src=a.href;img.alt=a.querySelector('img')?.alt||'';dlg.querySelector('p').textContent=a.closest('figure')?.querySelector('figcaption')?.textContent||'';dlg.showModal();}));dlg.querySelector('button').addEventListener('click',()=>dlg.close());dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});}const range=document.querySelector('#clearance');if(range){const update=()=>{const h=Number(range.value),ratio=(10/h)**3;document.querySelector('#hvalue').textContent=h+' mm';document.querySelector('#ratio').textContent=ratio.toFixed(2)+'×';document.querySelector('#pressurebar').style.width=Math.min(100,ratio/8*100)+'%';};range.addEventListener('input',update);update();}
document.querySelector('#print-resume')?.addEventListener('click',()=>window.print());
// Motion-only layer: 21st.dev Reveal (staggered blur/fade) and Bento Grid
// pointer spotlight, adapted to the existing DOM with no framework dependency.
// Content is never concealed before JS loads, and reduced motion is respected.
;(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;
  const ease = 'cubic-bezier(.22,.61,.36,1)';
  const pending = new Set();
  const animations = new Set();
  let observer;
  function reveal(element, delay = 0, distance = 12) {
    if (!element || motion.matches || typeof element.animate !== 'function') return;
    const animation = element.animate(
      [{opacity:.28, transform:`translateY(${distance}px)`, filter:'blur(2px)'},
       {opacity:1, transform:'translateY(0)', filter:'blur(0)'}],
      {duration:480, delay, easing:ease, fill:'backwards'}
    );
    animations.add(animation);
    animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
  }
  function stop() {
    observer?.disconnect();
    pending.clear();
    for (const animation of animations) animation.cancel();
    animations.clear();
  }
  motion.addEventListener?.('change', event => { if (event.matches) stop(); });
  addEventListener('beforeprint', stop);

  // First-visit hero/intro sequences. Do not animate the page in response to
  // deep links into long case studies; preserve the exact scroll destination.
  if (!location.hash) {
    const hero = document.querySelector('.hero');
    if (hero) {
      [...hero.querySelectorAll(':scope > div > .eyebrow, :scope > div > h1, :scope > div > p:not(.eyebrow), :scope > div > .actions')]
        .forEach((node,index) => reveal(node, index * 65, 12));
      reveal(hero.querySelector('figure'), 120, 14);
    } else {
      const intro = document.querySelector('.intro-block,.case-top,.case-title');
      if (intro) reveal(intro, 0, 9);
    }
  }

  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      let index = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        pending.delete(entry.target);
        // Avoid animating an already visible target while using a jump link.
        if (entry.target.matches(':focus-within,:target')) continue;
        reveal(entry.target, Math.min(index++ * 50, 120));
      }
    }, {threshold:0, rootMargin:'0px 0px -30px 0px'});
    // Keep long articles themselves stationary; reveal their constituent
    // headers, figures, and short sections as the reader reaches them.
    const selector = [
      '.section-head','.work-row','main > .section','main > .columns > section',
      '.expanded-heading','.project-facts','.expanded-body > section > h3',
      '.expanded-body .gallery > figure','.expanded-body .model','.expanded-body .chart',
      '.case-body > section > h2','.case-body .gallery > figure',
      '.case-body .model','.skills > div','.resume-document > section > h2'
    ].join(',');
    document.querySelectorAll(selector).forEach(element => {
      // Animate only elements entering from below, not visible or above.
      if (element.getBoundingClientRect().top > innerHeight - 15) {
        pending.add(element);
        observer.observe(element);
      }
    });
    // A keyboard user may focus something before scrolling; avoid hiding it.
    document.addEventListener('focusin', event => {
      for (const element of pending) {
        if (element.contains(event.target)) {
          observer.unobserve(element); pending.delete(element);
        }
      }
    });
  }

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.work-row').forEach(row => {
      row.addEventListener('pointermove', event => {
        if (motion.matches) return;
        const bounds = row.getBoundingClientRect();
        row.style.setProperty('--pointer-x', (event.clientX - bounds.left) + 'px');
        row.style.setProperty('--pointer-y', (event.clientY - bounds.top) + 'px');
      }, {passive:true});
    });
  }
})();
