/**
 * Vishal Sarkate — Portfolio Content & Configuration
 * ---------------------------------------------------
 * Easiest way to add your own photos, posters, and videos:
 * Drop files into the media/ folders and double-click "Update My Media.bat".
 *
 * Edit this file directly if you want to customize text, email, phone,
 * Instagram link, or software descriptions.
 */

window.SITE = {
  meta: {
    title: "Vishal Sarkate — Video Editor & Cinematographer",
    description:
      "Interactive portfolio film for Vishal Sarkate, a video editor and cinematographer based in India working with international clients.",
    siteUrl: "https://vishalsarkate.com",
    ogImage: "og-image.png"
  },

  person: {
    name: "Vishal Sarkate",
    role: "Video editor and cinematographer",
    tagline:
      "Creative video editor and cinematographer. Five years of cutting stories for startups, documentaries, brands and TV commercials.",
    locationNote: "Based in India. Working worldwide.",
    brandMark: "v",
    headerLabel: "Vishal Sarkate / Final cut"
  },

  landing: {
    ctaLabel: "Enter the experience",
    soundHint: "Best with sound on",
    skipLabel: "Skip to the work",
    introWords: "Roll camera.",
    ambientVideo: "",
    marqueeItems: [
      "Edit",
      "Colour",
      "Cinematography",
      "Motion design",
      "Sound design",
      "Photography"
    ]
  },

  contact: {
    primaryCtaLabel: "Let's work together",
    email: "redstellarcreatives@gmail.com",
    emailSubject: "Project inquiry — Vishal Sarkate",
    emailLabel: "Email",
    phone: "9359294533",
    phoneHref: "tel:+919359294533",
    phoneLabel: "+91 93592 94533",
    instagramUrl: "https://www.instagram.com/the.asteroid_?obrf=MTB3aTN5dGVhcjNweA==",
    instagramHandle: "@the.asteroid_",
    instagramLabel: "Instagram",
    linkedinUrl: "https://www.linkedin.com/in/vforvishal02/",
    behanceUrl: "https://www.behance.net/vishalsarkate1",
    bookingUrl: "https://cal.com/vishal-sarkate",
    bookingLabel: "Book a call"
  },

  levels: [
    {
      id: "level-1",
      number: 1,
      shortLabel: "Editor",
      title: "The Editor",
      subtitle: "The tools behind the cut. Click any clip to open its work.",
      timecodeStart: "00:00:00:00",
      scrubProgress: 0.0
    },
    {
      id: "level-2",
      number: 2,
      shortLabel: "Showreel",
      title: "The Showreel",
      subtitle: "Widescreen films and vertical reels. Scroll sideways to explore.",
      timecodeStart: "00:00:24:00",
      scrubProgress: 0.2
    },
    {
      id: "level-3",
      number: 3,
      shortLabel: "Grade",
      title: "Before and After",
      subtitle: "Raw footage in. A finished picture out.",
      timecodeStart: "00:00:48:00",
      scrubProgress: 0.4
    },
    {
      id: "level-4",
      number: 4,
      shortLabel: "Lens",
      title: "The Lens",
      subtitle: "Stills from behind the camera. Scroll sideways or click any frame to inspect.",
      timecodeStart: "00:01:12:00",
      scrubProgress: 0.6
    },
    {
      id: "level-5",
      number: 5,
      shortLabel: "Person",
      title: "The Person Behind the Cut",
      subtitle: "Who is making the decisions.",
      timecodeStart: "00:01:36:00",
      scrubProgress: 0.8
    },
    {
      id: "wrap",
      number: 6,
      shortLabel: "Wrap",
      title: "Experience complete",
      subtitle: "That's a wrap.",
      timecodeStart: "00:02:00:00",
      scrubProgress: 1.0
    }
  ],

  skills: {
    tracks: ["V2", "V1", "A1"],
    hoverHint: "Click to see the work",
    timecodes: [
      "00:00:00:00",
      "00:00:12:00",
      "00:00:24:00",
      "00:00:36:00",
      "00:00:48:00"
    ],
    defaultClipId: "premiere-pro",
    clips: [
      {
        id: "after-effects",
        track: "V2",
        label: "After Effects",
        startPct: 6,
        widthPct: 32,
        retroColor: "lavender",
        detailType: "keyframes",
        description:
          "Clean title sequences, kinetic typography, subtle cleanups and invisible compositing that never distract from the frame."
      },
      {
        id: "illustrator",
        track: "V2",
        label: "Illustrator",
        startPct: 52,
        widthPct: 24,
        retroColor: "ochre",
        detailType: "vector",
        description:
          "Bespoke vector graphics, poster layouts, lower thirds and brand marks prepared crisp for print and motion."
      },
      {
        id: "premiere-pro",
        track: "V1",
        label: "Premiere Pro",
        startPct: 0,
        widthPct: 64,
        retroColor: "slate",
        detailType: "cuts",
        description:
          "Narrative assembly, commercial pacing, rhythmic montage and multi-cam selects built to hold attention without rush."
      },
      {
        id: "colour-grading",
        track: "V1",
        label: "Colour grading",
        startPct: 64.5,
        widthPct: 35.5,
        retroColor: "sage",
        detailType: "swatch",
        description:
          "Balanced skin tones, film-inspired contrast curves and shot-to-shot consistency from flat log camera originals."
      },
      {
        id: "sound-design",
        track: "A1",
        label: "Sound design",
        startPct: 3,
        widthPct: 87,
        retroColor: "terracotta",
        detailType: "waveform",
        description:
          "Dialogue cleanup, room tone, ambience and the small sounds that make a scene feel real."
      }
    ]
  },

  toolPortfolios: {
    "premiere-pro": {
      id: "premiere-pro",
      name: "Premiere Pro",
      eyebrow: "Editorial & Assembly",
      summary: "Narrative cuts, commercial pacing, music videos and vertical social edits assembled in Adobe Premiere Pro.",
      kind: "video",
      items: [
        {
          id: "pp-cappadocia",
          title: "Cappadocia, at first light",
          category: "Travel film · Offline & online edit",
          duration: "2:14",
          orientation: "landscape",
          videoPath: "",
          thumbnailPath: "",
          placeholderStyle: "warm-horizon",
          notes: "Cut to breath and ambient wind; multi-cam sunrise sequences."
        },
        {
          id: "pp-rooftop",
          title: "Rooftop",
          category: "Music video · Rhythmic cut",
          duration: "3:02",
          orientation: "landscape",
          videoPath: "",
          thumbnailPath: "",
          placeholderStyle: "urban-slate",
          notes: "Percussive frame-accurate cutting synced to live stems."
        },
        {
          id: "pp-long-road",
          title: "The long road",
          category: "Short film · Narrative edit",
          duration: "6:40",
          orientation: "landscape",
          videoPath: "",
          thumbnailPath: "",
          placeholderStyle: "autumn-amber",
          notes: "Long-form story pacing built around dialogue silence."
        },
        {
          id: "pp-reel-midnight",
          title: "Midnight chai",
          category: "Vertical reel · 9:16 edit",
          duration: "0:34",
          orientation: "vertical",
          videoPath: "",
          thumbnailPath: "",
          placeholderStyle: "bazaar-dusk",
          notes: "Fast, tactile 9:16 street montage for social release."
        }
      ]
    },
    "after-effects": {
      id: "after-effects",
      name: "After Effects",
      eyebrow: "Motion Graphics & Compositing",
      summary: "Kinetic typography, title cards, UI overlays, tracking and clean visual effects crafted in Adobe After Effects.",
      kind: "video",
      items: [
        {
          id: "ae-kinetic-reel",
          title: "Kinetic type study 01",
          category: "Motion graphics · Typography",
          duration: "0:42",
          orientation: "landscape",
          videoPath: "",
          thumbnailPath: "",
          placeholderStyle: "urban-slate",
          notes: "Editorial sans-serif rhythm with subtle motion blur and grain."
        },
        {
          id: "ae-title-sequence",
          title: "Monsoon main titles",
          category: "Title design · Compositing",
          duration: "1:08",
          orientation: "landscape",
          videoPath: "",
          thumbnailPath: "",
          placeholderStyle: "monsoon-street",
          notes: "3D camera tracked credits composited cleanly over rain plates."
        },
        {
          id: "ae-brand-pack",
          title: "Modular broadcast package",
          category: "Motion system · Lower thirds",
          duration: "0:50",
          orientation: "landscape",
          videoPath: "",
          thumbnailPath: "",
          placeholderStyle: "coastal-teal",
          notes: "Reusable mogrt templates built for rapid international delivery."
        },
        {
          id: "ae-vertical-motion",
          title: "Frame by frame HUD",
          category: "Motion reel · 9:16",
          duration: "0:28",
          orientation: "vertical",
          videoPath: "",
          thumbnailPath: "",
          placeholderStyle: "ridge-twilight",
          notes: "Viewfinder callouts and animated specs for launch teasers."
        }
      ]
    },
    "illustrator": {
      id: "illustrator",
      name: "Illustrator",
      eyebrow: "Illustrations & Posters",
      summary: "Editorial film posters, vector key art, minimal typography studies and print-ready artwork drawn in Adobe Illustrator.",
      kind: "poster",
      filterTabs: ["All", "Posters", "Key Art", "Typography", "Editorial"],
      items: [
        {
          id: "ai-poster-01",
          title: "Final Cut — Festival Poster",
          category: "Film poster · Vector print",
          filterTag: "Posters",
          year: "2026",
          imagePath: "",
          placeholderStyle: "bazaar-dusk",
          notes: "Minimal two-tone screenprint poster with hairline grid geometry."
        },
        {
          id: "ai-poster-02",
          title: "Monsoon Nocturne",
          category: "Key art · Illustration",
          filterTag: "Key Art",
          year: "2025",
          imagePath: "",
          placeholderStyle: "monsoon-street",
          notes: "Flat vector silhouette study paired with condensed grotesque type."
        },
        {
          id: "ai-poster-03",
          title: "Redstellar Type Specimen",
          category: "Poster design · Typography",
          filterTag: "Typography",
          year: "2026",
          imagePath: "",
          placeholderStyle: "golden-dusk",
          notes: "Swiss-inspired typographic poster featuring blood-red registration marks."
        },
        {
          id: "ai-poster-04",
          title: "Alpine Dispatch",
          category: "Editorial illustration",
          filterTag: "Editorial",
          year: "2025",
          imagePath: "",
          placeholderStyle: "alpine-moss",
          notes: "Layered topographic vector curves created for documentary sleeve art."
        },
        {
          id: "ai-poster-05",
          title: "24fps Timecode Study",
          category: "Typography · Print",
          filterTag: "Typography",
          year: "2026",
          imagePath: "",
          placeholderStyle: "urban-slate",
          notes: "Monospace grid composition celebrating 35mm leader marks."
        },
        {
          id: "ai-poster-06",
          title: "Harbor Title Card",
          category: "Key art · Vector",
          filterTag: "Key Art",
          year: "2025",
          imagePath: "",
          placeholderStyle: "coastal-teal",
          notes: "Clean vector horizon palette built for broadcast title cards."
        },
        {
          id: "ai-poster-07",
          title: "Jaipur Night Market",
          category: "Film poster · Limited print",
          filterTag: "Posters",
          year: "2026",
          imagePath: "",
          placeholderStyle: "warm-horizon",
          notes: "Warm ochre and slate poster series for indie short release."
        },
        {
          id: "ai-poster-08",
          title: "Varanasi Morning Essay",
          category: "Editorial illustration",
          filterTag: "Editorial",
          year: "2025",
          imagePath: "",
          placeholderStyle: "morning-haze",
          notes: "Minimalist architectural study for festival program cover."
        }
      ]
    },
    "colour-grading": {
      id: "colour-grading",
      name: "Colour grading",
      eyebrow: "Look Development & Finishing",
      summary: "Film emulation, skin-tone separation and balanced dynamic range from log originals.",
      kind: "video",
      items: [
        {
          id: "cg-valley",
          title: "Valley opener — Log to 709",
          category: "Colour study · Kodak 2383 emulation",
          duration: "0:48",
          orientation: "landscape",
          videoPath: "",
          thumbnailPath: "",
          placeholderStyle: "alpine-moss",
          notes: "Cold morning shadows paired with preserved highlight roll-off."
        },
        {
          id: "cg-low-tide",
          title: "Low tide — Golden hour match",
          category: "Commercial grade",
          duration: "0:30",
          orientation: "landscape",
          videoPath: "",
          thumbnailPath: "",
          placeholderStyle: "golden-dusk",
          notes: "Matched mixed tungsten and coastal sunset across three cameras."
        }
      ]
    },
    "sound-design": {
      id: "sound-design",
      name: "Sound design",
      eyebrow: "Foley, Ambience & Mix",
      summary: "Quiet dialogue cleanup, spatial foley and atmospheric beds that ground every frame.",
      kind: "video",
      items: [
        {
          id: "sd-edge",
          title: "Edge of the water — Foley pass",
          category: "Soundscape · Mix",
          duration: "0:58",
          orientation: "landscape",
          videoPath: "",
          thumbnailPath: "",
          placeholderStyle: "coastal-teal",
          notes: "Layered surf transients, wind rumble and subtle hydrophone texture."
        },
        {
          id: "sd-bazaar",
          title: "Old bazaar — Street ambience",
          category: "Documentary mix · 9:16",
          duration: "0:38",
          orientation: "vertical",
          videoPath: "",
          thumbnailPath: "",
          placeholderStyle: "bazaar-dusk",
          notes: "Binaural crowd bed sculpted around clean close-mic voiceover."
        }
      ]
    }
  },

  projectCategories: ["All", "Commercial", "Personal"],
  projects: [
    {
      id: "cappadocia",
      title: "Cappadocia, at first light",
      section: "Personal",
      category: "Personal · Travel film",
      duration: "2:14",
      orientation: "landscape",
      videoPath: "",
      thumbnailPath: "",
      placeholderStyle: "warm-horizon",
      notes: "16mm-inspired grade, natural morning ambience and measured pacing."
    },
    {
      id: "rooftop",
      title: "Rooftop",
      category: "Music video",
      duration: "3:02",
      orientation: "landscape",
      videoPath: "",
      thumbnailPath: "",
      placeholderStyle: "urban-slate",
      notes: "Single-location choreography cut to percussive acoustic transients."
    },
    {
      id: "reel-chai",
      title: "Midnight chai",
      category: "Vertical reel",
      duration: "0:34",
      orientation: "vertical",
      videoPath: "",
      thumbnailPath: "",
      placeholderStyle: "bazaar-dusk",
      notes: "9:16 nocturnal street study cut for mobile-first viewing."
    },
    {
      id: "edge-of-water",
      title: "Edge of the water",
      category: "Brand film",
      duration: "0:58",
      orientation: "landscape",
      videoPath: "",
      thumbnailPath: "",
      placeholderStyle: "coastal-teal",
      notes: "Aerial coastal study with crisp foley and restrained title work."
    },
    {
      id: "the-long-road",
      title: "The long road",
      category: "Short film",
      duration: "6:40",
      orientation: "landscape",
      videoPath: "",
      thumbnailPath: "",
      placeholderStyle: "autumn-amber",
      notes: "Narrative short edited for breath, silence and emotional continuity."
    },
    {
      id: "reel-monsoon",
      title: "First rain",
      category: "Vertical film",
      duration: "0:46",
      orientation: "vertical",
      videoPath: "",
      thumbnailPath: "",
      placeholderStyle: "monsoon-street",
      notes: "Handheld vertical cinematography with custom foley bed."
    },
    {
      id: "above-cloud-line",
      title: "Above the cloud line",
      category: "Documentary",
      duration: "4:21",
      orientation: "landscape",
      videoPath: "",
      thumbnailPath: "",
      placeholderStyle: "alpine-moss",
      notes: "High-altitude portrait combining handheld verite and quiet voiceover."
    },
    {
      id: "low-tide",
      title: "Low tide",
      category: "Commercial",
      duration: "0:30",
      orientation: "landscape",
      videoPath: "",
      thumbnailPath: "",
      placeholderStyle: "golden-dusk",
      notes: "Tight 30-second broadcast cut with bespoke sound bed."
    },
    {
      id: "reel-ridge",
      title: "Ridge ascent",
      category: "Vertical reel",
      duration: "0:29",
      orientation: "vertical",
      videoPath: "",
      thumbnailPath: "",
      placeholderStyle: "ridge-twilight",
      notes: "9:16 speed-ramped mountain dispatch graded in Resolve."
    }
  ],

  beforeAfter: {
    rawImage: "",
    finalImage: "",
    rawLabel: "Raw",
    finalLabel: "Final",
    caption: "Valley opener. Shot flat, graded for depth and cold morning air.",
    hint: "Drag the handle"
  },

  photoCategories: ["All", "Travel", "People", "Culture", "Nature", "Commercial"],
  photos: [
    { id: "photo-arch-window", title: "Jharokha at dawn", category: "Culture", imagePath: "", aspect: "narrow", placeholderStyle: "portrait-shade", instagramUrl: "", exif: { lens: "50mm", aperture: "f/2.0", iso: "ISO 320", location: "Jaipur, India" } },
    { id: "photo-sunset-silhouette", title: "Dusk silhouette", category: "People", imagePath: "", aspect: "wide", placeholderStyle: "bazaar-dusk", instagramUrl: "", exif: { lens: "35mm", aperture: "f/1.8", iso: "ISO 400", location: "Goa, India" } },
    { id: "photo-ghat-road", title: "Ghat switchback", category: "Nature", imagePath: "", aspect: "medium", placeholderStyle: "alpine-moss", instagramUrl: "", exif: { lens: "24mm", aperture: "f/5.6", iso: "ISO 160", location: "Western Ghats" } },
    { id: "photo-alpine-glow", title: "Alpenglow peak", category: "Nature", imagePath: "", aspect: "wide", placeholderStyle: "warm-horizon", instagramUrl: "", exif: { lens: "70-200mm", aperture: "f/5.6", iso: "ISO 100", location: "Himachal, India" } },
    { id: "photo-courtyard-prayer", title: "Quiet courtyard", category: "Culture", imagePath: "", aspect: "medium", placeholderStyle: "golden-dusk", instagramUrl: "", exif: { lens: "50mm", aperture: "f/2.2", iso: "ISO 640", location: "Old Delhi" } },
    { id: "photo-bus-pan", title: "Morning rush pan", category: "Travel", imagePath: "", aspect: "wide", placeholderStyle: "autumn-amber", instagramUrl: "", exif: { lens: "35mm", aperture: "f/8.0", iso: "ISO 100", location: "Mumbai, India" } },
    { id: "photo-turban-portrait", title: "Elder in saffron", category: "People", imagePath: "", aspect: "narrow", placeholderStyle: "bazaar-dusk", instagramUrl: "", exif: { lens: "85mm", aperture: "f/1.4", iso: "ISO 200", location: "Pushkar, India" } },
    { id: "photo-milky-ridge", title: "Night sky ridge", category: "Nature", imagePath: "", aspect: "tall", placeholderStyle: "urban-slate", instagramUrl: "", exif: { lens: "16mm", aperture: "f/2.8", iso: "ISO 3200", location: "Spiti, India" } },
    { id: "photo-rain-leaves", title: "Monsoon foliage", category: "Nature", imagePath: "", aspect: "medium", placeholderStyle: "alpine-moss", instagramUrl: "", exif: { lens: "50mm", aperture: "f/2.8", iso: "ISO 250", location: "Coorg, India" } },
    { id: "photo-lake-sunrise", title: "First mist on water", category: "Travel", imagePath: "", aspect: "wide", placeholderStyle: "warm-horizon", instagramUrl: "", exif: { lens: "24mm", aperture: "f/4.0", iso: "ISO 200", location: "Udaipur, India" } },
    { id: "photo-puddle-stride", title: "Puddle reflection", category: "Commercial", imagePath: "", aspect: "medium", placeholderStyle: "monsoon-street", instagramUrl: "", exif: { lens: "35mm", aperture: "f/2.8", iso: "ISO 400", location: "Pune, India" } },
    { id: "photo-blue-door", title: "Afternoon nap", category: "Culture", imagePath: "", aspect: "medium", placeholderStyle: "coastal-teal", instagramUrl: "", exif: { lens: "50mm", aperture: "f/2.0", iso: "ISO 320", location: "Jodhpur, India" } },
    { id: "photo-temple-flag", title: "Saffron banner", category: "Culture", imagePath: "", aspect: "medium", placeholderStyle: "morning-haze", instagramUrl: "", exif: { lens: "70-200mm", aperture: "f/4.0", iso: "ISO 160", location: "Hampi, India" } },
    { id: "photo-train-window", title: "Konkan railway", category: "Travel", imagePath: "", aspect: "wide", placeholderStyle: "ridge-twilight", instagramUrl: "", exif: { lens: "35mm", aperture: "f/2.8", iso: "ISO 500", location: "Ratnagiri, India" } },
    { id: "photo-field-harvest", title: "Harvest light", category: "People", imagePath: "", aspect: "wide", placeholderStyle: "autumn-amber", instagramUrl: "", exif: { lens: "50mm", aperture: "f/2.8", iso: "ISO 200", location: "Nashik, India" } },
    { id: "photo-hand-flare", title: "Sun through fingers", category: "Commercial", imagePath: "", aspect: "medium", placeholderStyle: "golden-dusk", instagramUrl: "", exif: { lens: "50mm", aperture: "f/1.8", iso: "ISO 100", location: "Mumbai, India" } },
    { id: "photo-monsoon-cloud", title: "Gathering storm", category: "Nature", imagePath: "", aspect: "medium", placeholderStyle: "urban-slate", instagramUrl: "", exif: { lens: "24mm", aperture: "f/8.0", iso: "ISO 125", location: "Satara, India" } },
    { id: "photo-boat-horizon", title: "Still ferry", category: "Travel", imagePath: "", aspect: "wide", placeholderStyle: "coastal-teal", instagramUrl: "", exif: { lens: "85mm", aperture: "f/4.0", iso: "ISO 200", location: "Kochi, India" } },
    { id: "photo-marigold", title: "Marigold morning", category: "Culture", imagePath: "", aspect: "medium", placeholderStyle: "bazaar-dusk", instagramUrl: "", exif: { lens: "50mm", aperture: "f/1.4", iso: "ISO 400", location: "Varanasi, India" } },
    { id: "photo-ridge-walkers", title: "Two on the ridge", category: "Travel", imagePath: "", aspect: "medium", placeholderStyle: "warm-horizon", instagramUrl: "", exif: { lens: "70-200mm", aperture: "f/4.0", iso: "ISO 250", location: "Ladakh, India" } },
    { id: "photo-facade-grid", title: "Old city facades", category: "Commercial", imagePath: "", aspect: "medium", placeholderStyle: "monsoon-street", instagramUrl: "", exif: { lens: "50mm", aperture: "f/5.6", iso: "ISO 320", location: "Kolkata, India" } }
  ],

  story: {
    lines: [
      "I'm Vishal, a creative video editor and cinematographer with five years of experience turning raw footage into stories people remember.",
      "I started as a video editor at Marathi Kida Creative Media LLP. After two years I was promoted to Creative Content Head, where I led the entire post-production process, from first cut to final delivery. Running a team and a pipeline taught me how to edit fast without losing the craft.",
      "Today I work full-time as a freelance editor and cinematographer with clients around the world. My work spans tech startups, information-led content, documentaries, brand documentaries, TV commercials and artistic projects. Whatever the format, I start with the story, then shape the pacing, motion, colour and sound around it.",
      "I work in Premiere Pro, After Effects and Illustrator, with a calm, minimal and cinematic eye."
    ],
    achievements: [
      "Storyteller",
      "Motion designer",
      "Colourist",
      "Photographer"
    ]
  },

  wrap: {
    eyebrow: "Experience complete",
    heading: "That's a wrap.",
    summary:
      "End-to-end editorial, motion design, colour finishing and cinematography for international directors, brands and agencies.",
    capabilitiesTitle: "What I bring to a project",
    capabilities: [
      { category: "Edit", tool: "Premiere Pro" },
      { category: "Motion", tool: "After Effects" },
      { category: "Design", tool: "Illustrator" },
      { category: "Colour", tool: "Grading and finishing" },
      { category: "Sound", tool: "Design and mix" },
      { category: "Stills", tool: "Photography" }
    ],
    replayLabel: "Replay from the top"
  },

  collectibles: [
    { id: "cue-1", level: 1, label: "Director Cue 01", anchor: "timeline-top-right", position: { top: "-12px", right: "24px" } },
    { id: "cue-2", level: 2, label: "Director Cue 02", anchor: "level2-aside-bottom", position: { bottom: "8px", left: "4px" } },
    { id: "cue-3", level: 3, label: "Director Cue 03", anchor: "compare-top-edge", position: { top: "-12px", right: "24px" } },
    { id: "cue-4", level: 4, label: "Director Cue 04", anchor: "lens-header-cue", position: { top: "50%", left: "0px", transform: "translateY(-50%)" } },
    { id: "cue-5", level: 5, label: "Director Cue 05", anchor: "level5-eyebrow", position: { top: "2px", left: "calc(100% + 14px)" } }
  ],

  audio: {
    drone: "",
    clapper: "",
    bassHit: "",
    click: "",
    whoosh: "",
    shutter: "",
    chime: "",
    typeTick: ""
  }
};
