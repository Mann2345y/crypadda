// Coin ids look like Qwsogvtv82FCd. Anything else is refused before it can use
// up an API call.
export const isCoinId = (id: string) => /^[\w-]{1,40}$/.test(id);
