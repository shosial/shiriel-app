// Who is using the app on this device: whether the short welcome was done, the first name (kept on the device only),
// and whether the sample student's data is shown instead of the user's own (Settings > נתוני דוגמה).
import { createStore } from "./store";
import { me } from "./demo";

export const user = createStore("user", { onboarded: false, name: "", sample: false });
export const useUser = user.useStore;
export const useName = () => { const u = user.useStore(); return u.sample ? me.name : u.name; };
