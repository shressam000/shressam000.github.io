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
 const creatures=['/underwater/assets/pencil-fish.webp','/underwater/assets/coffee-octopus.webp'];
 all('.role button').forEach((b,i)=>{
  b.insertAdjacentHTML('afterbegin',shell(i+3,'<img src="'+creatures[i]+'" alt="" width="328" height="328" draggable="false">'));
 });
})();
