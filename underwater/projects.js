const projects = [
  {
    "id": "fashionforward-origin",
    "category": "INFO 380 · Product design & prototyping · Team project",
    "title": "FashionForward Origin",
    "href": "https://shressam000.github.io/fashionforward-origin/",
    "label": "Open original",
    "report": {
      "Situation": "Shipment updates could take up to 72 hours to reach a fashion retailer. Staff had to decide which deliveries needed attention with information that could already be out of date.",
      "Task": "Our team needed to prioritize the most important steps in tracking a shipment. My role was to turn those decisions into a working prototype.",
      "Action": "We compared what supply chain managers, analysts, and suppliers needed, then organized the work into Jira sprints. I built a dashboard that separates delayed shipments from deliveries still waiting for confirmation.",
      "Result": "The prototype lets staff choose a shipment, check its status, and confirm delivery in one place."
    }
  },
  {
    "id": "city-watch",
    "category": "UW Protothon · Accessible design · Solo project",
    "title": "City Watch",
    "src": "/underwater/assets/city-watch-cover.png",
    "alt": "City Watch presentation by Samyak Shrestha",
    "href": "https://www.figma.com/deck/uCtdWyMW5sbKem8Nsa4rK6",
    "label": "View presentation",
    "report": {
      "Situation": "Reporting a neighborhood issue took five steps. On a phone, small controls and hard-to-read labels made it easy to miss what to do next.",
      "Task": "For my solo project at UW’s Protothon, the goal was to make filing a report easier for people with different levels of comfort using a phone.",
      "Action": "I reviewed the path from starting a report to submitting it, cut unnecessary steps, and made the remaining actions easier to spot with larger tap targets and clearer labels.",
      "Result": "The redesigned flow takes three steps instead of five."
    }
  },
  {
    "id": "zara",
    "category": "INFO 331 · Research & information architecture · Team project",
    "title": "ZARA Website Redesign",
    "src": "/underwater/assets/zara-cover.png",
    "alt": "ZARA website redesign presentation cover",
    "href": "/underwater/assets/zara-redesign.pdf",
    "label": "Presentation slides",
    "more": "/underwater/assets/zara-strategy.pdf",
    "report": {
      "Situation": "ZARA’s website puts photography first. Our team explored how someone looking for a specific item could find it while browsing the collections.",
      "Task": "The design challenge was to give shoppers a clearer route from the homepage to a product while keeping ZARA’s visual identity.",
      "Action": "We created personas, mapped the paths shoppers might take, and used a sitemap to rethink how categories fit together. Wireframes let us work through where navigation should appear alongside product images.",
      "Result": "The final proposal pairs a revised category structure with wireframes showing how shoppers move from a collection to a product page."
    }
  },
  {
    "id": "bitefinder",
    "title": "BiteFinder",
    "category": "INFO 340 · Team project",
    "href": "https://info340-react-project.web.app/",
    "label": "Open BiteFinder",
    "report": {
      "Situation": "Finding a restaurant and remembering it for later are two parts of the same decision. A place that looks good today might be a better fit for a future date night.",
      "Task": "Our team built BiteFinder to help people explore Seattle restaurants. My role was to build the list pages and keep each person’s saved lists tied to their account.",
      "Action": "I built the list overview and detail pages in React, added a form for naming and describing lists, and connected the pages to Firebase. Guests get a sign-in prompt when they try to save.",
      "Result": "Signed-in diners can create a list, open it to see saved restaurants, and return to it after refreshing the page."
    }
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
