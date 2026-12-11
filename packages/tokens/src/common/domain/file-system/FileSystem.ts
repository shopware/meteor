export interface FileSystem {
  saveFile(path: string, content: string): void;
  readFile(path: string): string;
}
