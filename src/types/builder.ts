export type BlockType = 'text' | 'image' | 'button';

export type EmailBlock = {
  id: string;
  type: 'text' | 'image' | 'row' | 'button';
  content: string; // Used for text or image URL
  link?: string;
  columns?: EmailBlock[][];
  style: {
    fontSize?: string;
    color?: string;
    width?: string;
    height?: string;
    textAlign?: 'left' | 'center' | 'right';
    backgroundColor?: string;
    borderRadius?: string;
  };
};