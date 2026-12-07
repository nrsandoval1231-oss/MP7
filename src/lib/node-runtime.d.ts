declare module 'node:fs' {
  const fs: {
    existsSync(path: string): boolean;
    realpathSync(path: string): string;
    readFileSync(path: string, encoding: string): string;
    statSync(path: string): { isFile(): boolean; isDirectory(): boolean };
  };
  export default fs;
}

declare module 'node:path' {
  const path: {
    sep: string;
    isAbsolute(value: string): boolean;
    resolve(...values: string[]): string;
    join(...values: string[]): string;
    dirname(value: string): string;
  };
  export default path;
}
