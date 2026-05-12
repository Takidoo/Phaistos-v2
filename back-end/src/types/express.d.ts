declare global {
  namespace Express {
    interface Request {
      user?: { id: number; username: string };
      player?: { id: string; username: string };
    }
  }
}

export {};
