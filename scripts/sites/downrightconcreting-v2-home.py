#!/usr/bin/env python3
"""Down Right Concreting — V2 homepage settings (staging copy `downrightconcreting-v2`).

Writes only homepage keys (sections.*, services, sectionOrder, logo size, look, fontSet).
Every claim here is from the business's own old website or is visible in its photos;
credentials, awards and named clients wait for the owner (see the V2 review doc).
Prints SQL statements (one per key) for the staging row.
"""
import json, sys

A = 'https://www.leadpages.com.au/assets/sites/downrightconcreting/'
G = A + 'gallery/'
ORANGE = '#E96D20'

home = {}

home['logo.heightPx'] = 80     # twice the 40px it rendered at (desktop)
home['logo.heightPxM'] = 58    # twice the 29px it rendered at (phones)
home['look'] = 'architectural'
home['fontSet'] = 'montserrat'

# Old services list kept for rollback / the later service-page redesign.
home['servicesV1'] = '__COPY_SERVICES__'
home['services'] = [
    {"on": True, "title": "Residential concreting", "body": "Driveways, paths, pergolas, house slabs, pool surrounds and more.",
     "image": G + "exposed-aggregate/05.jpg", "icon": "home",
     "cta": {"on": True, "label": "Residential", "linkAction": "page", "linkPage": "residential-concrete"}},
    {"on": True, "title": "Commercial concreting", "body": "Large-scale concrete work for commercial spaces across Canberra.",
     "image": G + "commercial/04.jpg", "icon": "building-2",
     "cta": {"on": True, "label": "Commercial", "linkAction": "page", "linkPage": "commercial-concrete"}},
    {"on": True, "title": "Decorative finishes", "body": "Exposed aggregate, stencil pattern, coloured and plain grey finishes.",
     "image": G + "decorative/03.jpg", "icon": "layers",
     "cta": {"on": True, "label": "Finishes", "linkAction": "page", "linkPage": "services"}},
    {"on": True, "title": "Site preparation", "body": "Excavation and site preparation through DRC Excavation Services.",
     "image": A + "page-excavation.jpg", "icon": "hard-hat",
     "cta": {"on": True, "label": "Excavation", "linkAction": "page", "linkPage": "excavation"}},
]

S = {}
S['heroSlider'] = {
    "on": True, "layout": "split", "splitTone": "dark", "splitSide": "right",
    "splitH1": "Concrete contractors Canberra",
    "slides": [{
        "on": True, "imageUrl": G + "decorative/21.jpg",
        "eyebrow": "",
        "heading": "Solid foundations.", "highlightText": "Exceptional finishes.",
        "subText": "Residential and commercial concreting across Canberra, Queanbeyan and surrounding areas.",
        "primaryCtaText": "Request a quote", "primaryCtaAction": "quote",
        "primaryCtaBg": ORANGE, "primaryCtaFg": "#FFFFFF",
        "secondaryCtaText": "View our projects", "secondaryCtaAction": "page", "secondaryCtaPage": "gallery",
        "secondaryCtaFg": "#FFFFFF", "secondaryCtaFill": False, "secondaryCtaOutline": True}],
    "badges": [], "highlightBreak": True, "autoplay": False, "textCase": "normal", "textAlign": "left",
    "minHeightDesktop": 560, "minHeightMobile": 520, "overlayStrength": 35}
S['trustBar'] = {"on": True, "mode": "slogan", "slogan": "To be done right, it's got to be Down Right.",
                 "bg": ORANGE, "fg": "#FFFFFF", "badges": []}
S['services'] = {"on": True, "mode": "photo", "photoCols": "4", "photoClamp": "3", "photoHeadSplit": False,
                 "photoIconBadge": True, "photoMore": "arrow",
                 "eyebrow": "What we do", "heading": "Concrete solutions from the ground up.", "intro": ""}
S['textBox'] = {
    "on": True, "layout": "bleed", "imageSide": "left", "bleedTone": "dark", "featuresLook": "ticks", "textAlign": "left",
    "eyebrow": "Commercial concreting", "heading": "Built for the bigger jobs.", "intro": "",
    "content": "We understand the importance of building sustainable concreting solutions that will stand the test of time. We've facilitated many large-scale jobs and helped establish commercial spaces enjoyed by many people across Canberra.",
    "image": G + "commercial/01.jpg", "imageAlt": "Grey concrete paving across a commercial building forecourt",
    "features": [{"on": True, "icon": "check", "text": "Commercial slabs"},
                 {"on": True, "icon": "check", "text": "Car parks and driveways"},
                 {"on": True, "icon": "check", "text": "Forecourts and paving"},
                 {"on": True, "icon": "check", "text": "Excavation and site preparation"}],
    "ctaLabel": "Commercial enquiries", "ctaHref": "#quote"}
S['featuredProjects'] = {
    "on": True, "layout": "tiles", "columns": 4,
    "eyebrow": "Concrete finishes", "heading": "Choose the right finish for your project.",
    "intro": "Finishes to suit your style, budget and how the area will be used.",
    "projects": [
        {"on": True, "title": "Exposed aggregate", "image": G + "exposed-aggregate/02.jpg", "link": "/exposed-aggregate-concrete"},
        {"on": True, "title": "Coloured concrete", "image": G + "plain-coloured/08.jpg", "link": "/coloured-concrete"},
        {"on": True, "title": "Stencil pattern", "image": G + "decorative/02.jpg", "link": "/stencil-pattern-concrete"},
        {"on": True, "title": "Plain grey", "image": G + "plain-coloured/02.jpg", "link": "/grey-concrete"}]}
S['why'] = {
    "on": True, "layout": "row", "eyebrow": "", "heading": "Why choose Down Right?",
    "items": [{"icon": "home", "title": "Residential & commercial", "body": ""},
              {"icon": "layers", "title": "Decorative & functional finishes", "body": ""},
              {"icon": "hard-hat", "title": "Excavation & site preparation", "body": ""},
              {"icon": "map-pin", "title": "Canberra, Queanbeyan & surrounds", "body": ""}],
    # Shown only once the owner confirms them (V2 review doc, "Business information").
    "pendingConfirmation": [{"icon": "calendar-days", "title": "Established 2003"},
                            {"icon": "award", "title": "HIA member"},
                            {"icon": "shield-check", "title": "Licensed & insured"}]}
S['ctaBanner'] = '__KEEP_OFF__'
S['faq'] = '__KEEP_OFF__'
S['footer.taglineAccent'] = "it's got to be Down Right."

SECTION_ORDER = ["heroSlider", "trustBar", "services", "textBox", "featuredProjects", "premiumGallery",
                 "why", "reviews", "area", "quote", "navMenu", "footer"]

def sql():
    W = "where slug='downrightconcreting-v2'"
    out = []
    def setp(path, val):
        out.append("update public.sites set config=jsonb_set(config,'{%s}',$j$%s$j$::jsonb,true) %s;" % (path, json.dumps(val, ensure_ascii=False, separators=(',', ':')), W))
    for k, v in home.items():
        if v == '__COPY_SERVICES__':
            out.append("update public.sites set config=jsonb_set(config,'{servicesV1}',config->'services',true) %s and not (config ? 'servicesV1');" % W)
            continue
        setp(k.replace('.', ','), v)
    for k, v in S.items():
        if v == '__KEEP_OFF__':
            out.append("update public.sites set config=jsonb_set(config,'{sections,%s,on}','false') %s;" % (k, W)); continue
        if '.' in k:
            a, b = k.split('.'); setp('sections,%s,%s' % (a, b), v); continue
        setp('sections,' + k, v)
    setp('sectionOrder', SECTION_ORDER)
    return out

# Applied as in-database edits (they reuse photos and reviews already in the config):
RAW_SQL = r"""
-- homepage portfolio: 12 photos picked from the gallery page, captions hidden until approved
update public.sites s set config = jsonb_set(s.config,'{sections,premiumGallery}', (s.config#>'{sections,premiumGallery}') || jsonb_build_object(
  'on', true, 'layout', 'filmstrip', 'structureMode', 'filtered', 'filtersEnabled', true, 'headerLayout', 'split', 'radius', 2,
  'eyebrow', 'Our projects', 'heading', 'Real projects. Real results.',
  'intro', 'A selection of residential and commercial work across Canberra and the region.',
  'lightboxCaptions', false, 'overlay', 'none', 'showCta', true, 'ctaText', 'View the full gallery', 'ctaAction', 'page:gallery',
  'mosaicLayout', '[]'::jsonb,
  'images', (select jsonb_agg(e order by array_position(array['drc-decorative-21','drc-commercial-05','drc-exposed-aggregate-05','drc-decorative-15','drc-commercial-01','drc-exposed-aggregate-04','drc-decorative-11','drc-plain-coloured-01','drc-commercial-03','drc-decorative-19','drc-exposed-aggregate-01','drc-plain-coloured-03'], e->>'id'))
             from jsonb_array_elements(s.config#>'{pages,11,pageSections,premiumGallery,images}') e
             where e->>'id' = any(array['drc-decorative-21','drc-commercial-05','drc-exposed-aggregate-05','drc-decorative-15','drc-commercial-01','drc-exposed-aggregate-04','drc-decorative-11','drc-plain-coloured-01','drc-commercial-03','drc-decorative-19','drc-exposed-aggregate-01','drc-plain-coloured-03']))
)) where slug='downrightconcreting-v2';
-- testimonials: no star ratings (none were given), Shane Gilbert's street address removed
update public.sites s set config = jsonb_set(s.config,'{sections,reviews}', (s.config#>'{sections,reviews}') || jsonb_build_object(
  'on', true, 'layout', 'quotes', 'theme', 'dark', 'quoteStars', false, 'eyebrow', 'Testimonials', 'heading', 'What our customers say',
  'bgImage', 'https://www.leadpages.com.au/assets/sites/downrightconcreting/gallery/exposed-aggregate/02.jpg',
  'items', (select jsonb_agg(case when e->>'who' like 'Shane Gilbert%' then (e || jsonb_build_object('who','Shane Gilbert, owner-builder','text', replace(e->>'text',' at our residence at 1 Demaine Crescent Fadden ACT',' at our residence'))) - 'stars' else e - 'stars' end order by o)
            from jsonb_array_elements(s.config#>'{sections,reviews,items}') with ordinality t(e,o))
)) where slug='downrightconcreting-v2';
-- footer: "since 2003" waits for the owner's confirmation
update public.sites set config = jsonb_set(config,'{sections,footer,blurb}', to_jsonb(replace(config#>>'{sections,footer,blurb}','Canberra''s concrete specialists since 2003 — ','Canberra''s concrete specialists — '))) where slug='downrightconcreting-v2';
"""

QUOTE = {
    "eyebrow": "Get a quote", "heading": "Get a free quote for your project.",
    "sub": "Tell us what you're planning and we'll come back to you with a quote. Prefer to talk? Call 0419 635 520.",
    "formTitle": "Your project", "button": "Send enquiry",
    "paths": [{"on": True, "key": "residential", "label": "Residential", "icon": "home", "uploadsLabel": "Photos or plans (optional)", "uploadsHelp": "Photos of the area or plans help us quote. Up to 5 files, 10 MB each."},
              {"on": True, "key": "commercial", "label": "Commercial", "icon": "building", "uploadsLabel": "Plans, drawings or tender documents (optional)", "uploadsHelp": "PDF or photos. Up to 5 files, 10 MB each."}],
    "pathsLabel": "Project type", "fieldOrder": "project-first",
    "showJob": False, "showSuburb": False, "showDetail": True, "lblDetail": "Tell us about the project",
    "detailPh": "What you need, the access to the site, anything else that helps.",
    "showEmail": True, "reqEmail": True, "uploadsOn": True, "uploadsMax": "5",
    "extraFields": [
        {"on": True, "label": "What do you need?", "type": "select", "path": "residential", "required": True, "placeholder": "Select a service", "options": "Driveway\nPath or paving\nPool surround\nHouse slab\nShed or garage slab\nDecorative finish on existing concrete\nExcavation only\nSomething else"},
        {"on": True, "label": "What do you need?", "type": "select", "path": "commercial", "required": True, "placeholder": "Select a service", "options": "Slab\nCar park or driveway\nForecourt or paving\nExcavation and site preparation\nSomething else"},
        {"on": True, "label": "Company", "type": "text", "path": "commercial", "required": True, "placeholder": "Company name"},
        {"on": True, "label": "Tender or quote due date", "type": "date", "path": "commercial", "required": False},
        {"on": True, "label": "Suburb / location", "type": "text", "path": "", "required": True, "placeholder": "e.g. Gungahlin"},
        {"on": True, "label": "Approx. area (m²)", "type": "number", "path": "", "required": False, "placeholder": "e.g. 50"},
        {"on": True, "label": "Timeframe", "type": "select", "path": "", "required": False, "placeholder": "Select timeframe", "options": "As soon as possible\nWithin 1 month\n1–3 months\n3+ months\nJust planning"},
        {"on": True, "label": "Finish preference", "type": "select", "path": "residential", "required": False, "placeholder": "Select a finish", "options": "Exposed aggregate\nStencil pattern\nColoured\nPlain grey\nNot sure yet"}]}

if __name__ == '__main__':
    for s in sql(): print(s)
    print("update public.sites s set config = jsonb_set(s.config,'{sections,quote}', (s.config#>'{sections,quote}') || $j$%s$j$::jsonb) where slug='downrightconcreting-v2';" % json.dumps(QUOTE, ensure_ascii=False, separators=(',', ':')))
    print(RAW_SQL)
