const road = {
  url: "https://images.unsplash.com/photo-1721413059017-2c4232b10ded?auto=format&fit=crop&w=1200&q=80",
};

const streetlight = {
  url: "https://images.unsplash.com/photo-1634358615550-a592353e8a36?auto=format&fit=crop&w=1200&q=80",
};

const garbage = {
  url: "https://images.unsplash.com/photo-1631451705997-00e7502d6689?auto=format&fit=crop&w=1200&q=80",
};

const drain = {
  url: "https://images.unsplash.com/photo-1706376586103-2767dbe55556?auto=format&fit=crop&w=1200&q=80",
};

const waterlogging = {
  url: "https://images.unsplash.com/photo-1738541923029-a5243ec88d3b?auto=format&fit=crop&w=1200&q=80",
};

const pothole = {
  url: "https://images.unsplash.com/photo-1721413059017-2c4232b10ded?auto=format&fit=crop&w=1200&q=80",
};

const footpath = {
  url: "https://images.unsplash.com/photo-1717185691293-4ecd7072b847?auto=format&fit=crop&w=1200&q=80",
};

const busstop = {
  url: "https://images.unsplash.com/photo-1703591564484-f30c642d8356?auto=format&fit=crop&w=1200&q=80",
};

import type { Complaint } from "./complaints";

/** The city the demo records and the map are set in. */
export const CITY = { name: "Bhubaneswar", center: [20.2961, 85.8245] as [number, number], zoom: 12 };

const at = (day: number, hour: number) =>
  `2026-12-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:30:00+05:30`;

/** Demo records, newest first. Every one is flagged isSample and uses an RW-DEMO id. */
export const SAMPLE_COMPLAINTS: Complaint[] = [
  {
    id: "RW-DEMO-1008",
    name: "Ananya Mishra",
    category: "roads",
    description:
      "The service road surface has crumbled for nearly 200 metres. Loose gravel is making two-wheelers skid, especially after dark.",
    location: "Khandagiri–Baramunda service road, near Khandagiri Square",
    photo: road.url,
    lat: 20.2562,
    lng: 85.7802,
    supports: 29,
    status: "Submitted",
    createdAt: at(26, 9),
    updatedAt: at(26, 9),
    isSample: true,
  },
  {
    id: "RW-DEMO-1007",
    name: "Rakesh Behera",
    category: "streetlights",
    description:
      "Three streetlights in a row have been dead for two weeks. The stretch is pitch dark and residents avoid walking here at night.",
    location: "Sailashree Vihar Phase 7, Chandrasekharpur",
    photo: streetlight.url,
    lat: 20.3391,
    lng: 85.8098,
    supports: 41,
    status: "Submitted",
    createdAt: at(24, 19),
    updatedAt: at(24, 19),
    isSample: true,
  },
  {
    id: "RW-DEMO-1006",
    name: "Sasmita Pradhan",
    category: "sanitation",
    description:
      "The community bin has not been cleared for over a week. Waste is spilling onto the lane and attracting stray animals.",
    location: "Lane 4, Nayapalli, behind ISKCON Temple",
    photo: garbage.url,
    lat: 20.2927,
    lng: 85.8103,
    supports: 96,
    status: "Under Review",
    createdAt: at(22, 8),
    updatedAt: at(23, 11),
    isSample: true,
  },
  {
    id: "RW-DEMO-1005",
    name: "Debasish Nayak",
    category: "drainage",
    description:
      "The roadside drain is choked with silt and plastic. Stagnant water is breeding mosquitoes right outside the shops.",
    location: "Lingaraj Temple Road, Old Town",
    photo: drain.url,
    lat: 20.2402,
    lng: 85.8361,
    supports: 63,
    status: "Under Review",
    createdAt: at(19, 10),
    updatedAt: at(21, 15),
    isSample: true,
  },
  {
    id: "RW-DEMO-1004",
    name: "Priyanka Das",
    category: "drainage",
    description:
      "Even a short spell of rain floods the underpass ankle-deep. Buses and autos stall here and commuters have to wade through.",
    location: "Rasulgarh Square underpass",
    photo: waterlogging.url,
    lat: 20.2958,
    lng: 85.8597,
    supports: 212,
    status: "In Progress",
    createdAt: at(15, 17),
    updatedAt: at(20, 12),
    isSample: true,
  },
  {
    id: "RW-DEMO-1003",
    name: "Soumya Ranjan Sahoo",
    category: "roads",
    description:
      "A deep pothole in the left lane fills with water and is invisible at night. Two bikes have already fallen here this month.",
    location: "Janpath Road, near Saheed Nagar Square",
    photo: pothole.url,
    lat: 20.2889,
    lng: 85.8437,
    supports: 148,
    status: "In Progress",
    createdAt: at(12, 8),
    updatedAt: at(18, 10),
    isSample: true,
  },
  {
    id: "RW-DEMO-1002",
    name: "Lipika Mohanty",
    category: "infrastructure",
    description:
      "Paving slabs were missing over the drain, forcing pedestrians onto the road. Slabs have now been relaid by the ward office.",
    location: "Jaydev Vihar–Nandankanan Road, near Kalinga Hospital",
    photo: footpath.url,
    lat: 20.3104,
    lng: 85.8189,
    supports: 87,
    status: "Resolved",
    createdAt: at(8, 11),
    updatedAt: at(17, 16),
    isSample: true,
  },
  {
    id: "RW-DEMO-1001",
    name: "Amit Kumar Jena",
    category: "infrastructure",
    description:
      "The bus shelter roof panel had broken off and the bench was bent. The shelter has been repaired and is safe to use again.",
    location: "Patia Square bus stop, KIIT Road",
    photo: busstop.url,
    lat: 20.3534,
    lng: 85.8262,
    supports: 54,
    status: "Resolved",
    createdAt: at(5, 9),
    updatedAt: at(14, 13),
    isSample: true,
  },
];
