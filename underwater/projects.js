const projects = [
  {
    "id": "fashionforward-origin",
    "category": "INFO 380 · Product design & prototyping · Team project",
    "title": "FashionForward Origin",
    "problem": "A fashion retailer could wait up to 72 hours for a shipment update. Our team mapped out what staff needed to know, prioritized features, and planned sprints in Jira.",
    "solution": "My role was to turn that plan into an interactive prototype. Staff can open a shipment, check its status, and confirm delivery from the same dashboard.",
    "href": "https://shressam000.github.io/fashionforward-origin/",
    "label": "Open original"
  },
  {
    "id": "city-watch",
    "category": "UW Protothon · Accessible design · Solo project",
    "title": "City Watch",
    "problem": "City Watch is a mobile app concept for reporting neighborhood problems like potholes and damaged sidewalks. The challenge at UW’s Protothon was to make the process easier for more people to use.",
    "solution": "The redesigned flow cuts a report from five steps to three. Larger tap targets and clearer labels make it easier to see what to do next.",
    "src": "/underwater/assets/city-watch-cover.png",
    "alt": "City Watch presentation by Samyak Shrestha",
    "href": "https://www.figma.com/deck/uCtdWyMW5sbKem8Nsa4rK6",
    "label": "View presentation"
  },
  {
    "id": "zara",
    "category": "INFO 331 · Research & information architecture · Team project",
    "title": "ZARA Website Redesign",
    "problem": "Our team explored how shoppers move from ZARA’s homepage to a specific product. The challenge was to make categories easier to browse while keeping the site’s visual identity.",
    "solution": "We used personas and user flows to map how people shop, then reorganized the sitemap and sketched the new navigation in wireframes.",
    "src": "/underwater/assets/zara-cover.png",
    "alt": "ZARA website redesign presentation cover",
    "href": "/underwater/assets/zara-redesign.pdf",
    "label": "Presentation slides",
    "more": "/underwater/assets/zara-strategy.pdf"
  },
  {
    "id": "bitefinder",
    "title": "BiteFinder",
    "category": "INFO 340 · Team project",
    "problem": "Find your next favorite spot.",
    "solution": "Discover great food around Seattle.",
    "href": "https://info340-react-project.web.app/",
    "label": "Open BiteFinder"
  }
];
if(typeof module!=='undefined')module.exports=projects;

function bitePreview(url){
 const a=document.createElement('a');
 a.className='live-bite'; a.href=url; a.target='_blank'; a.rel='noopener';
 a.setAttribute('aria-label','Open BiteFinder');
 a.style.cssText='display:block;position:relative;overflow:hidden;width:100%;aspect-ratio:1.5;border-radius:6px';
 const frame=document.createElement('iframe');
 frame.src=url; frame.loading='lazy'; frame.title='BiteFinder'; frame.inert=true; frame.tabIndex=-1;
 frame.style.cssText='position:absolute;inset:0;width:250%;height:250%;border:0;transform-origin:top left;transform:scale(.4);pointer-events:none';
 a.append(frame);return a;
}
