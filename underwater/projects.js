const projects = [
  {
    "id": "fashionforward-origin",
    "category": "INFO 380 · Product design & prototyping · Team project",
    "title": "FashionForward Origin",
    "href": "https://shressam000.github.io/fashionforward-origin/",
    "label": "Open original",
    "paragraphs": [
      "Worked with my team to help a fashion retailer spot late shipments when updates could take up to 72 hours to arrive. Compared what suppliers, analysts, and supply chain managers needed, then helped prioritize the work across three sprints in Jira.",
      "Built a dashboard prototype that separates delayed shipments from those awaiting confirmation. Staff can check a shipment’s status and confirm delivery in one place."
    ]
  },
  {
    "id": "city-watch",
    "category": "UW Protothon · Accessible design · Solo project",
    "title": "City Watch",
    "src": "/underwater/assets/city-watch-cover.png",
    "alt": "City Watch presentation by Samyak Shrestha",
    "href": "https://www.figma.com/deck/uCtdWyMW5sbKem8Nsa4rK6",
    "label": "View presentation",
    "paragraphs": [
      "Redesigned a five-step reporting process for a solo project at UW’s Protothon. Small buttons and hard-to-read labels made it difficult to report a problem like a damaged sidewalk from a phone.",
      "Removed unnecessary decisions, enlarged tap targets, and clarified the labels for each issue. The Figma prototype lets residents submit a report in three steps and check its status afterward."
    ]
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
    "paragraphs": [
      "Worked with my team to make specific items easier to find without losing the large photos that define ZARA’s website. Created shopper personas and mapped the paths shoppers might take from the homepage to a product.",
      "Reorganized categories in the sitemap and built Figma wireframes to show where navigation could sit alongside product images. Explained the proposed path from collection to product page in a written report and presented it to the class."
    ]
  },
  {
    "id": "bitefinder",
    "title": "BiteFinder",
    "category": "INFO 340 · Team project",
    "href": "https://info340-react-project.web.app/",
    "label": "Open BiteFinder",
    "paragraphs": [
      "Built the saved lists feature for BiteFinder, a Seattle restaurant app. Diners needed a way to rename a list without leaving the page they were on. Used AI to compare approaches, then chose to let diners edit the name directly on both the overview and detail pages.",
      "Created a reusable React component with accessible labels, input validation, error messages, and Save and Cancel options. Set up Firebase to update only the list name, keeping saved restaurants and other details intact."
    ]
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
