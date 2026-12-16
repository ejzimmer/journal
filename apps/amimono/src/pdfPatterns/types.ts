// Positions are in PDF points, measured from the page's top-left corner.
export type Box = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export type PageTextItem = Box & { text: string };

export type PageText = {
  width: number;
  height: number;
  items: PageTextItem[];
};

export type PatternStep = {
  pageIndex: number;
  firstRow: number;
  lastRow: number;
  box: Box;
  isChartRow: boolean;
};
