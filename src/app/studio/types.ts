export type Board = {
  title: string;
  shots: {
    id: string;
    beats: number;
    text: string;
    image?: string;
    editable: boolean;
  }[];
  files: { name: string; url: string }[];
  versions: { id: string; at: string; what: string }[];
};
