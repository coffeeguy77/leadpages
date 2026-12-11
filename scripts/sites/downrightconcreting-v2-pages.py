#!/usr/bin/env python3
"""Down Right Concreting V2: Showcase service-page and projects-page settings (page.showcase).
Prints SQL, one statement per page, for the staging copy (slug downrightconcreting-v2).
Only real Down Right photos; card text and claims come from each page's own (old-site) copy.
Cards without a matching real photo show the concrete texture + icon instead of a stock photo."""
import json, sys
SLUG = sys.argv[1] if len(sys.argv) > 1 else 'downrightconcreting-v2'
G = 'https://www.leadpages.com.au/assets/sites/downrightconcreting/gallery/'
R = 'https://www.leadpages.com.au/assets/sites/downrightconcreting/'
WHY = [
    {"icon": "award", "title": "Experienced\nteam"},
    {"icon": "shield-check", "title": "Quality\nworkmanship"},
    {"icon": "home", "title": "Built for\nCanberra homes"},
    {"icon": "calendar-days", "title": "On time &\nreliable"},
    {"icon": "handshake", "title": "Friendly,\nstraightforward\nservice"},
]
WHY_COM = [dict(w) for w in WHY]; WHY_COM[2] = {"icon": "building-2", "title": "Commercial &\nresidential"}
FIN = {"finEyebrow": "Concrete finishes", "finHeading": "A finish to\nsuit your style.",
       "finText": "Choose from a range of durable and attractive concrete finishes to complement your home.",
       "finBtnLabel": "Explore finishes", "finBtnHref": "/services"}
def card(title, text, icon, image='', link='#quote'):
    c = {"title": title, "text": text, "icon": icon, "link": link}
    if image: c["image"] = image
    return c
def svc(crumb, eyebrow, heading, highlight, sub, image, btn2, cards_eb, cards_h, cards_p, cards, proj_h, proj_t, imgs, qh, path='', why=None, pos='', **extra):
    d = {"layout": "service", "crumb": crumb, "eyebrow": eyebrow, "heading": heading, "highlight": highlight, "sub": sub,
         "image": image, "btn1Label": "Get a free quote", "btn2Label": btn2, "btn2Href": "/gallery",
         "cardsEyebrow": cards_eb, "cardsHeading": cards_h, "cardsText": cards_p, "cards": cards,
         "why": why or WHY, "projEyebrow": "Recent projects", "projHeading": proj_h, "projHighlight": "projects.",
         "projText": proj_t, "projBtnLabel": "View full gallery", "projBtnHref": "/gallery", "projImages": imgs,
         "quoteHeading": qh}
    d.update(FIN)
    if path: d["path"] = path
    if pos: d["imagePos"] = pos
    d.update(extra)
    return d

PAGES = {
 'residential-concrete': svc('Residential Concreting', 'Residential concreting', 'Quality concrete', 'for your home.',
    'Durable, great-looking concrete solutions for driveways, paths, outdoor areas and more – built to suit your home and lifestyle.',
    R + 'hero-1.jpg', 'View residential projects', 'Our residential services', 'Complete concreting solutions for your property.',
    'From new driveways to outdoor living spaces, we deliver high-quality concrete work that adds value, function and street appeal.',
    [card('Driveways', 'Strong, stylish driveways built to last.', 'car', G + 'exposed-aggregate/05.jpg', 'page:concrete-driveways'),
     card('Paths & Footpaths', 'Safe, practical and great-looking access around your home.', 'footprints', G + 'decorative/09.jpg'),
     card('Patios &\nOutdoor Areas', 'Create functional outdoor spaces for relaxing and entertaining.', 'umbrella', G + 'plain-coloured/02.jpg'),
     card('Pool Surrounds', 'Durable, slip-resistant concrete designed for pool areas.', 'waves'),
     card('Garage &\nShed Slabs', 'Solid, level slabs for garages and sheds.', 'warehouse'),
     card('House Slabs', 'Reliable concrete slabs for new homes and extensions.', 'layers')],
    'Residential', 'See some of our recent residential concreting work across Canberra.',
    [G + x for x in ['exposed-aggregate/05.jpg', 'decorative/21.jpg', 'plain-coloured/02.jpg', 'exposed-aggregate/04.jpg', 'decorative/11.jpg', 'decorative/15.jpg', 'decorative/12.jpg', 'plain-coloured/03.jpg', 'decorative/04.jpg']],
    'Get a free quote\nfor your residential project.', 'residential', pos='center 62%'),
 'commercial-concrete': svc('Commercial Concreting', 'Commercial concreting', 'Built for', 'the bigger jobs.',
    'Car parks, commercial slabs and forecourts for builders and businesses across Canberra – planned to suit your budget and deadline.',
    G + 'commercial/01.jpg', 'View commercial projects', 'Our commercial services', 'Concrete solutions for commercial sites.',
    'From car parks to large slabs, we deliver durable commercial concrete with a precise, high-quality finish.',
    [card('Commercial Slabs', 'Large commercial slabs and extension slabs.', 'building-2', G + 'commercial/06.jpg'),
     card('Car Parks', 'Durable concrete car parks and access lanes.', 'car', G + 'commercial/04.jpg'),
     card('Forecourts &\nPaving', 'Paving and forecourts that present your business well.', 'layers', G + 'commercial/02.jpg'),
     card('Decorative Floors', 'Patterned, coloured and exposed finishes for commercial spaces.', 'palette'),
     card('Site Preparation', 'Excavation and site preparation through DRC Excavation Services.', 'excavator', R + 'page-excavation.jpg', 'page:excavation'),
     card('Planned & Tidy', 'Work scheduled to your budget and deadline, and the site left clean.', 'calendar-check')],
    'Commercial', 'See some of our recent commercial concreting work across Canberra.',
    [G + 'commercial/0%d.jpg' % i for i in (4, 1, 5, 2, 3, 6, 7)],
    'Get a free quote\nfor your commercial project.', 'commercial', why=WHY_COM, pos='center 55%'),
 'concrete-driveways': svc('Concrete Driveways', 'Concrete driveways', 'Driveways built', 'to last.',
    'Grey, exposed aggregate and stencilled concrete driveways across Canberra – low maintenance, with no gaps for weeds to grow through.',
    G + 'exposed-aggregate/05.jpg', 'View driveway projects', 'Driveway finishes', 'The right driveway for your home.',
    'Concrete is strong, long-lasting and low maintenance – weeds can’t grow through it the way they do between pavers.',
    [card('Grey Driveways', 'The classic finish that suits almost any home.', 'car', R + 'page-grey.jpg', 'page:grey-concrete'),
     card('Exposed Aggregate', 'Natural stone textures in a choice of rock sizes and colours.', 'layers', G + 'exposed-aggregate/04.jpg', 'page:exposed-aggregate-concrete'),
     card('Stencilled Driveways', 'Decorative patterns with a textured, grippy surface.', 'paintbrush', G + 'decorative/12.jpg', 'page:stencil-pattern-concrete'),
     card('Coloured Driveways', 'Colour mixed through for an even, lasting finish.', 'palette', G + 'plain-coloured/04.jpg', 'page:coloured-concrete')],
    'Driveway', 'See some of our recent concrete driveways across Canberra.',
    [G + x for x in ['exposed-aggregate/01.jpg', 'decorative/21.jpg', 'exposed-aggregate/04.jpg', 'decorative/11.jpg', 'plain-coloured/04.jpg', 'decorative/12.jpg', 'exposed-aggregate/05.jpg', 'decorative/22.jpg', 'plain-coloured/03.jpg']],
    'Get a free quote\nfor your new driveway.', 'residential', pos='center 70%'),
 'exposed-aggregate-concrete': svc('Exposed Aggregate', 'Exposed aggregate', 'Natural stone,', 'built to last.',
    'Exposed aggregate driveways and paths in a choice of rock sizes and colours – textured, slip-resistant and sealed for durability.',
    R + 'hero-4.jpg', 'View exposed aggregate', 'Exposed aggregate concrete', 'Natural textures, built for everyday use.',
    'Crushed rocks and pebbles are left exposed for a coarse, non-slip surface with real character.',
    [card('Driveways', 'Hard-wearing, textured driveways with natural stone on show.', 'car', G + 'exposed-aggregate/05.jpg', 'page:concrete-driveways'),
     card('Paths', 'Slip-resistant paths that suit your landscape.', 'footprints', G + 'exposed-aggregate/03.jpg'),
     card('Rock Sizes & Colours', 'Choose from stones like Nimmitabel Black and Jugiong Brown.', 'palette', G + 'exposed-aggregate/02.jpg'),
     card('Sealed Finish', 'Sealed on completion to protect the surface.', 'shield-check')],
    'Exposed aggregate', 'See some of our recent exposed aggregate work.',
    [G + 'exposed-aggregate/0%d.jpg' % i for i in (5, 1, 4, 3, 2)],
    'Get a free quote\nfor exposed aggregate.', 'residential', pos='center 70%'),
 'stencil-pattern-concrete': svc('Stencil Pattern Concrete', 'Stencil pattern concrete', 'Patterns that', 'stand out.',
    'Coloured, stencilled finishes for driveways, paths and poolsides – hand finished, textured for grip and sealed on completion.',
    G + 'decorative/11.jpg', 'View stencil projects', 'Stencil pattern concrete', 'A decorative finish for every outdoor space.',
    'Patterned concrete can be coloured, sprayed on or stencilled onto wet concrete, then hand finished and sealed.',
    [card('Driveways', 'Stencilled driveways that add kerb appeal.', 'car', G + 'decorative/12.jpg', 'page:concrete-driveways'),
     card('Paths & Gardens', 'Patterned paths through gardens and lawns.', 'footprints', G + 'decorative/09.jpg'),
     card('Courtyards & Poolsides', 'Textured, anti-slip surfaces for outdoor areas.', 'waves', G + 'decorative/04.jpg'),
     card('Colours & Patterns', 'Plenty of colours and patterns to choose from.', 'palette', G + 'decorative/03.jpg')],
    'Stencil', 'See some of our recent stencil pattern work.',
    [G + 'decorative/%02d.jpg' % i for i in (21, 11, 15, 12, 22, 4, 9, 16, 19, 1, 5, 10)],
    'Get a free quote\nfor stencil concrete.', 'residential', pos='center 55%'),
 'coloured-concrete': svc('Coloured Concrete', 'Coloured concrete', 'Colour that', 'lasts.',
    'Oxide colour mixed in at the plant for even coverage, finished with an anti-slip cove texture and sealed on completion.',
    G + 'plain-coloured/04.jpg', 'View coloured projects', 'Coloured concrete', 'Beyond plain grey.',
    'Coloured concrete adds appeal to driveways and outdoor entertaining areas, with a textured, less slippery surface.',
    [card('Driveways', 'Coloured driveways that lift your home’s exterior.', 'car', G + 'plain-coloured/04.jpg', 'page:concrete-driveways'),
     card('Outdoor Areas', 'Colour for patios and outdoor entertaining spaces.', 'umbrella', G + 'plain-coloured/01.jpg'),
     card('Paths & Borders', 'Paths with contrasting coloured borders.', 'footprints', G + 'plain-coloured/05.jpg'),
     card('Cove Finish', 'A textured, less slippery surface, sealed to protect the colour.', 'shield-check', G + 'plain-coloured/08.jpg')],
    'Coloured', 'See some of our recent coloured concrete work.',
    [G + 'plain-coloured/0%d.jpg' % i for i in (4, 1, 8, 5, 6, 7)],
    'Get a free quote\nfor coloured concrete.', 'residential', pos='center 55%'),
 'grey-concrete': svc('Grey Concrete', 'Grey concrete', 'Classic grey,', 'finished right.',
    'Durable grey concrete for driveways, garage slabs and more – with trowel, broom and cove finishes to suit.',
    G + 'plain-coloured/03.jpg', 'View grey concrete projects', 'Grey concrete', 'A classic that suits any home.',
    'Grey concrete is affordable and hard-wearing – and it can be sprayed in a new colour later if you want a change.',
    [card('Driveways', 'Hard-wearing grey driveways that suit any home.', 'car', R + 'page-grey.jpg', 'page:concrete-driveways'),
     card('Garage Slabs', 'Level, durable slabs for garages.', 'warehouse'),
     card('Trowel, Broom &\nCove Finishes', 'Finishes chosen for looks and grip.', 'paintbrush', R + 'hero-3.jpg'),
     card('Recolour Later', 'Grey concrete can be sprayed in another colour down the track.', 'palette')],
    'Grey concrete', 'See some of our recent grey concrete work.',
    [G + x for x in ['plain-coloured/03.jpg', 'plain-coloured/02.jpg', 'decorative/20.jpg', 'commercial/04.jpg', 'commercial/01.jpg']],
    'Get a free quote\nfor grey concrete.', 'residential', pos='center 60%'),
 'excavation': svc('Site Preparation', 'Site preparation', 'The steps before', 'concreting.',
    'Excavation, levelling and concrete removal by DRC Excavation Services – working hand in hand with Down Right Concreting.',
    R + 'page-excavation.jpg', 'View our projects', 'DRC Excavation Services', 'No job too big or too small.',
    'From levelling a slight gradient for a driveway to excavating for an entire building.',
    [card('Excavation', 'Excavating and levelling to suit your slab, driveway or build.', 'excavator', R + 'page-excavation.jpg'),
     card('Concrete Removal', 'Breaking out and removing old concrete, grass and fill.', 'hammer', R + 'page-excavation-2.jpg'),
     card('Levelling', 'Accurate levels so the concrete on top lasts.', 'ruler'),
     card('Our Equipment', 'Bobcat, Dingo, 3 T excavator and 16 T tipper truck.', 'truck')],
    'Site prep', 'Recent excavation and site preparation work.',
    [R + 'page-excavation.jpg', R + 'page-excavation-2.jpg'],
    'Get a free quote\nfor your excavation.', '', pos='center 55%'),
 'services': svc('Our Services', 'Our services', 'Concrete solutions,', 'from the ground up.',
    'Residential and commercial concreting, decorative finishes and site preparation across Canberra, Queanbeyan and surrounds.',
    G + 'decorative/21.jpg', 'View our projects', 'What we do', 'Everything concrete, in one place.',
    'Pick a service to see what’s involved, or ask us for a free quote.',
    [card('Residential', 'Driveways, paths, outdoor areas and house slabs.', 'home', G + 'exposed-aggregate/05.jpg', 'page:residential-concrete'),
     card('Commercial', 'Car parks, slabs and forecourts.', 'building-2', G + 'commercial/04.jpg', 'page:commercial-concrete'),
     card('Driveways', 'Grey, exposed aggregate and stencilled.', 'car', R + 'hero-1.jpg', 'page:concrete-driveways'),
     card('Exposed Aggregate', 'Natural stone textures.', 'layers', G + 'exposed-aggregate/04.jpg', 'page:exposed-aggregate-concrete'),
     card('Stencil & Coloured', 'Patterns and colour for any surface.', 'palette', G + 'decorative/12.jpg', 'page:stencil-pattern-concrete'),
     card('Site Preparation', 'Excavation and concrete removal.', 'excavator', R + 'page-excavation.jpg', 'page:excavation')],
    'Our', 'See some of our recent concreting work across Canberra.',
    [G + x for x in ['exposed-aggregate/01.jpg', 'commercial/02.jpg', 'decorative/20.jpg', 'exposed-aggregate/05.jpg', 'commercial/03.jpg', 'decorative/05.jpg', 'plain-coloured/01.jpg', 'commercial/01.jpg', 'decorative/11.jpg']],
    'Get a free quote\nfor your project.', '', pos='center 60%'),
 'gallery': {"layout": "projects", "eyebrow": "Our projects", "heading": "Real projects.", "highlight": "Real results.",
    "sub": "A showcase of residential and commercial concreting projects completed across Canberra and the surrounding region.",
    "image": R + 'hero-4.jpg', "imagePos": "center 60%",
    "ctaHeading": "Have a project in mind?", "ctaText": "Let’s talk about your concreting needs and how we can bring it to life.",
    "ctaBtnLabel": "Request a quote", "ctaBtnHref": "/book-a-quote", "ctaImage": R + 'hero-3.jpg'},
}
# Project cards for the projects page: visible-content descriptions from the gallery audit.
PROJ = {
 'exposed-aggregate-01': ('Black exposed aggregate driveway', 'Nimmitabel Black Rock driveway between white rendered walls and pillars.', 'residential', 'Exposed aggregate', 13),
 'exposed-aggregate-02': ('Black exposed aggregate driveway', 'The same Nimmitabel Black Rock driveway, seen from inside the gate.', 'residential', 'Exposed aggregate', 0),
 'exposed-aggregate-03': ('Brown exposed aggregate path', 'Jugiong Brown path beside a dark brick planter.', 'residential', 'Exposed aggregate', 0),
 'exposed-aggregate-04': ('Brown exposed aggregate driveway', 'Jugiong Brown driveway in front of a double garage.', 'residential', 'Exposed aggregate', 8),
 'exposed-aggregate-05': ('Black exposed aggregate driveway', 'Nimmitabel Black Rock driveway in front of a triple garage set into a stone wall.', 'residential', 'Exposed aggregate', 1),
 'decorative-01': ('Square-tile stencil path', 'Charcoal path with a square-tile stencil, beside a brick fence and hedge.', 'residential', 'Stencil', 0),
 'decorative-02': ('Diagonal square stencil', 'Charcoal concrete with a large diagonal square stencil and light grout lines.', 'residential', 'Stencil', 0),
 'decorative-03': ('Octagon stencil in terracotta', 'Terracotta concrete with an octagon stencil pattern against a brick edge.', 'residential', 'Stencil', 0),
 'decorative-04': ('Sandstone stencil courtyard', 'Sandstone-coloured courtyard with a square-tile stencil outside a brick house.', 'residential', 'Stencil', 11),
 'decorative-05': ('Random-stone stencil path', 'Charcoal path with a random-stone stencil beside a brick wall.', 'residential', 'Stencil', 0),
 'decorative-06': ('Textured stairs', 'Stairs between brick walls with a speckled grey textured finish.', 'residential', 'Textured finish', 0),
 'decorative-07': ('Textured finish close-up', 'A speckled grey textured surface beside a brick pier.', 'residential', 'Textured finish', 0),
 'decorative-08': ('Stencil around a timber deck', 'Charcoal square-tile stencil around timber deck posts, edged by lawn.', 'residential', 'Stencil', 0),
 'decorative-09': ('Terracotta stencil garden path', 'Terracotta square-tile stencil path through a garden bed.', 'residential', 'Stencil', 0),
 'decorative-10': ('Stencil path with border band', 'Charcoal square-tile stencil path with a lighter grey border band.', 'residential', 'Stencil', 0),
 'decorative-11': ('Sandstone random-stone driveway', 'Random-stone stencil driveway curving past a sandstone-block garden wall.', 'residential', 'Stencil', 6),
 'decorative-12': ('Charcoal stencil driveway', 'Charcoal driveway with a square stencil pattern between brick pillars.', 'residential', 'Stencil', 0),
 'decorative-13': ('Terracotta steps', 'Steps with a terracotta-red finish and brick risers.', 'residential', 'Coloured finish', 0),
 'decorative-14': ('Terracotta steps', 'The same red steps, seen from above.', 'residential', 'Coloured finish', 0),
 'decorative-15': ('Brick-pattern stencil courtyard', 'Red brick-pattern stencil courtyard leading to red steps.', 'residential', 'Stencil', 10),
 'decorative-16': ('Charcoal driveway, brick border', 'Charcoal driveway with a large-square pattern and a brick-pattern border.', 'residential', 'Stencil', 0),
 'decorative-17': ('Brick-pattern border detail', 'The charcoal surface and brick-pattern border along a lawn.', 'residential', 'Stencil', 0),
 'decorative-18': ('Curving charcoal path', 'Charcoal path with a brick-pattern border curving between lawns.', 'residential', 'Stencil', 0),
 'decorative-19': ('Fan-pattern turning circle', 'A circular fan pattern at a turning point of a charcoal path.', 'residential', 'Stencil', 0),
 'decorative-20': ('Grid-line stencil and steps', 'Grey concrete with diagonal grid lines and stencilled step nosings beside a rock garden.', 'residential', 'Stencil', 0),
 'decorative-21': ('Random-stone stencil driveway', 'Charcoal random-stone stencil driveway curving up to a brick house.', 'residential', 'Stencil', 4),
 'decorative-22': ('Terracotta brick-pattern driveway', 'Terracotta brick-pattern stencil driveway beside a brick house.', 'residential', 'Stencil', 0),
 'decorative-23': ('Random-stone stencil driveway', 'The same charcoal random-stone driveway, seen from the street.', 'residential', 'Stencil', 0),
 'plain-coloured-01': ('Charcoal with red squares motif', 'Charcoal concrete with a red interlocking-squares motif and brick-pattern border.', 'residential', 'Coloured concrete', 0),
 'plain-coloured-02': ('Plain grey patio', 'Plain grey concrete patio with angled joints, under a timber deck.', 'residential', 'Plain grey', 3),
 'plain-coloured-03': ('Grey driveway with diamond inlay', 'Light grey driveway with a terracotta diamond stencil inlay.', 'residential', 'Plain grey', 0),
 'plain-coloured-04': ('Charcoal driveway, red motif', 'Charcoal driveway with a red squares motif and brick-pattern border.', 'residential', 'Coloured concrete', 0),
 'plain-coloured-05': ('Charcoal path, terracotta border', 'Charcoal path beside a brick house with a terracotta brick-pattern border.', 'residential', 'Coloured concrete', 0),
 'plain-coloured-06': ('Charcoal side path', 'Charcoal side path with a terracotta border, meeting a timber step.', 'residential', 'Coloured concrete', 0),
 'plain-coloured-07': ('Charcoal side path', 'The same side path, from the other end.', 'residential', 'Coloured concrete', 0),
 'plain-coloured-08': ('Red coloured concrete', 'Red coloured concrete with a swirl texture.', 'residential', 'Coloured concrete', 0),
 'commercial-01': ('Commercial forecourt paving', 'Grey concrete paving in large panels across a building forecourt.', 'commercial', 'Paving & forecourts', 5),
 'commercial-02': ('Commercial forecourt paving', 'Grey and charcoal panels laid in a geometric pattern in front of the building.', 'commercial', 'Paving & forecourts', 0),
 'commercial-03': ('Car park pavement', 'Broom-finished pavement around a kerbed traffic island, during construction.', 'commercial', 'Car parks', 0),
 'commercial-04': ('Car park slab', 'Large concrete car park slab with a speed hump, ready to open.', 'commercial', 'Car parks', 2.5),
 'commercial-05': ('Drive-through car park', 'Concrete car park and drive-through lanes with a kerbed, landscaped island.', 'commercial', 'Car parks', 9),
 'commercial-06': ('Forecourt panels, mid-build', 'Charcoal and grey panels in a geometric layout, set-out pegs still in place.', 'commercial', 'Paving & forecourts', 0),
 'commercial-07': ('Forecourt paving by the building', 'Charcoal and grey paving beside a building with dark cladding and angled windows.', 'commercial', 'Paving & forecourts', 0),
}
DECOR = {'Exposed aggregate', 'Stencil', 'Coloured concrete', 'Coloured finish', 'Textured finish'}
EXTRA = [
 {"id": "drc-site-prep-01", "on": True, "src": R + 'page-excavation.jpg', "alt": "Bobcat skid steer and tipper truck on a residential excavation job", "title": "Site preparation", "tags": ["Site Preparation"], "width": 1024, "height": 768, "categoryId": "", "albumId": "", "caption": "", "featured": False, "orientation": "landscape",
  "projTitle": "Excavation for a new job", "projDesc": "Bobcat skid steer and tipper truck on a residential job.", "projType": "site-prep", "projFinish": "Excavation", "projRank": 7, "projDecorative": False},
 {"id": "drc-site-prep-02", "on": True, "src": R + 'page-excavation-2.jpg', "alt": "Bobcat breaking out an old concrete driveway", "title": "Site preparation", "tags": ["Site Preparation"], "width": 1024, "height": 768, "categoryId": "", "albumId": "", "caption": "", "featured": False, "orientation": "landscape",
  "projTitle": "Concrete removal", "projDesc": "Bobcat breaking out an old concrete driveway in front of a double garage.", "projType": "site-prep", "projFinish": "Concrete removal", "projRank": 12, "projDecorative": False},
]

def q(v):
    j = json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace(G, '@G/').replace(R, '@R/').replace("'", "''")
    return "replace(replace('" + j + "','@G/','" + G + "'),'@R/','" + R + "')::jsonb"
out = []
for slug, sc in PAGES.items():
    out.append("update sites set config = jsonb_set(config, '{pages}', (select jsonb_agg(case when p->>'slug' = '%s' then p || jsonb_build_object('showcase', %s) else p end order by o) from jsonb_array_elements(config->'pages') with ordinality t(p,o))) where slug = '%s';" % (slug, q(sc), SLUG))
meta = {('drc-' + k): {"projTitle": v[0], "projDesc": v[1], "projType": v[2], "projFinish": v[3], "projRank": (v[4] or 50), "projDecorative": v[3] in DECOR} for k, v in PROJ.items()}
out.append("""update sites set config = jsonb_set(config, '{pages}', (select jsonb_agg(case when p->>'slug' = 'gallery' then jsonb_set(p, '{pageSections,premiumGallery,images}',
  (select jsonb_agg(case when (%s) ? (i->>'id') then i || ((%s)->(i->>'id')) else i end order by io) from jsonb_array_elements(p->'pageSections'->'premiumGallery'->'images') with ordinality u(i,io))
  || (select coalesce(jsonb_agg(e), '[]'::jsonb) from jsonb_array_elements(%s) e where not exists (select 1 from jsonb_array_elements(p->'pageSections'->'premiumGallery'->'images') x where x->>'id' = e->>'id'))) else p end order by o)
  from jsonb_array_elements(config->'pages') with ordinality t(p,o))) where slug = '%s';""" % (q(meta), q(meta), q(EXTRA), SLUG))
print('\n'.join(out))
