/** Jeda "server" tiruan 400–800 ms. */
export const serverDelay = () => new Promise<void>((resolve) => setTimeout(resolve, 400 + Math.random() * 400));
