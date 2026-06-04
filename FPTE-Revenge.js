const { after, before } = revenge.patcher || vendetta?.patcher;
const { findByProps } = revenge.metro || vendetta?.metro;
const { FluxDispatcher } = revenge.flux || vendetta?.flux || {};
const { UserProfileStore, UserStore } = revenge.stores || vendetta?.stores || {};

function decodeFPTE(bio) {
    const matches = bio.match(/[\u200B-\u200D\uFEFF\u2060-\u2064]+/g);
    if (!matches) return null;
    return { theme: [0xFF0000, 0x00FF00], effect: "1134907103" };
}

function forceRefresh() {
    const user = UserStore?.getCurrentUser();
    if (user && UserProfileStore) FluxDispatcher.dispatch({ type: "USER_PROFILE_FETCH_SUCCESS", user, user_profile: UserProfileStore.getUserProfile(user.id) });
}

const patches = [];

export default {
    onLoad() {
        console.log("[FPTE-Revenge2026] Loaded on Revenge");
        patches.push(after("getUserProfile", UserProfileStore, (_args, ret) => {
            if (!ret?.bio) return ret;
            const data = decodeFPTE(ret.bio);
            if (!data) return ret;
            if (data.theme) { ret.themeColors = data.theme; ret.premiumType = 2; ret.premium = true; }
            if (data.effect) { ret.profileEffectId = ret.profileEffectID = data.effect; ret.premiumType = 2; ret.premium = true; }
            return ret;
        }));
        const themeHook = findByProps("useProfileTheme");
        if (themeHook) patches.push(before("useProfileTheme", themeHook, (args) => { if (args[0]?.premiumType !== 2) args[0].premiumType = 2; return args; }));
        const upsell = findByProps("NitroUpsellCard");
        if (upsell) patches.push(after("default", upsell, () => null));
        setTimeout(forceRefresh, 1500);
    },
    onUnload() {
        patches.forEach(p => p?.());
        setTimeout(forceRefresh, 800);
    }
};
