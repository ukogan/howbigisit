export interface StateData {
  id: string;
  name: string;
  path: string;
  originalX: number;
  originalY: number;
}

export const statesData: StateData[] = [
  {
    id: "california",
    name: "California",
    path: "M 50 200 L 80 180 L 120 200 L 140 250 L 120 320 L 90 340 L 60 320 L 40 280 Z",
    originalX: 50,
    originalY: 200
  },
  {
    id: "texas",
    name: "Texas",
    path: "M 300 280 L 380 270 L 400 300 L 420 340 L 400 380 L 350 390 L 280 370 L 270 320 Z",
    originalX: 300,
    originalY: 280
  },
  {
    id: "newyork",
    name: "New York",
    path: "M 700 180 L 750 170 L 770 180 L 780 200 L 770 220 L 750 230 L 720 225 L 700 210 Z",
    originalX: 700,
    originalY: 180
  },
  {
    id: "florida",
    name: "Florida",
    path: "M 650 380 L 700 375 L 750 380 L 780 400 L 760 420 L 720 415 L 680 410 L 650 400 Z",
    originalX: 650,
    originalY: 380
  },
  {
    id: "alaska",
    name: "Alaska",
    path: "M 100 450 L 150 440 L 180 460 L 170 490 L 140 500 L 110 490 L 90 470 Z",
    originalX: 100,
    originalY: 450
  },
  {
    id: "montana",
    name: "Montana",
    path: "M 250 150 L 350 145 L 360 180 L 350 200 L 250 205 L 240 170 Z",
    originalX: 250,
    originalY: 150
  },
  {
    id: "michigan",
    name: "Michigan",
    path: "M 520 200 L 560 195 L 580 210 L 575 240 L 560 255 L 540 250 L 515 235 Z",
    originalX: 520,
    originalY: 200
  },
  {
    id: "nevada",
    name: "Nevada",
    path: "M 150 220 L 200 215 L 210 280 L 200 300 L 150 305 L 140 260 Z",
    originalX: 150,
    originalY: 220
  }
];
