(()=>{
 const palettes=[
 ['#113867','#c6eeff','saturate(1.28)'],
 ['#392269','#f4dafa','hue-rotate(66deg) saturate(1.38)'],
 ['#151823','#fff6e4','grayscale(.98) sepia(.22) contrast(1.15)'],
 ['#06485a','#b9ffe9','hue-rotate(-45deg) saturate(1.3)'],
 ['#6b2c20','#ffcf98','sepia(.77) saturate(1.96) hue-rotate(-18deg)']
 ];
 function shell(i,content){
  const [ink,rim,tint]=palettes[i];
  return '<span class="oyster" aria-hidden="true" style="--rim:'+rim+';--ink:'+ink+';--tint:'+tint+'"><span class="lid"></span><span class="bowl"></span><span class="gem">'+content+'</span></span>';
 }
 all('.discovery').forEach((section,i)=>{
 const original=section.querySelector('a'),link=original.cloneNode(false);
 link.className='relic';link.setAttribute('aria-label','Open '+projects[i].title+' preview');
 link.innerHTML=shell(i,i?'<img alt="" src="'+projects[i].src+'">':'<iframe src="/underwater/origin/index.html" title="Shipment dashboard thumbnail" inert tabindex="-1"></iframe>');
 link.onclick=original.onclick;
 section.append(link);
 });
 const frame=$('.relic iframe');
 new ResizeObserver(([entry])=>frame.style.transform='scale('+entry.contentRect.width/1440+')').observe(frame.parentElement);
 const icons=['<path d="M18 12L65 35 44 41 36 63Z" fill="currentColor"/><path d="M52 9v13M45 15h14M14 48v15m-7-8h14" stroke="currentColor" stroke-width="4"/>','<path d="M17 32H58V42Q58 61 38 61T17 42Z" fill="currentColor"/><path d="M55 36C76 30 72 53 55 50M14 65H62M28 26c7-8-8-8 0-17M41 26c7-8-8-8 0-17" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="4"/>'];
 all('.role button').forEach((b,i)=>b.insertAdjacentHTML('afterbegin',shell(i+3,'<svg viewBox="0 0 76 76">'+icons[i]+'</svg>')));
})();
