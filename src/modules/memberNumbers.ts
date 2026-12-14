/**
 * Adds the member number to the room's "entered", "left" and "disconnected" lines, e.g. "(Helia #123456 entered.)",
 * so alts and look-alike names can be told apart at a glance.
 *
 * The game already rewrites the name for these three messages (to "Nickname [Name]") in
 * ChatRoomGetSourceCharacterSubstitutions; the number is added at the same step, so it works even for someone
 * who has already left the room.
 */
import { settings } from "../settings";
import { hook, HookPriority } from "../sdk";

const ENTER_LEAVE = ["ServerEnter", "ServerLeave", "ServerDisconnect"];

export function initMemberNumbers(): void {
    hook("ChatRoomGetSourceCharacterSubstitutions", HookPriority.ADD_BEHAVIOR, (args, next) => {
        const substitutions: CommonSubtituteSubstitution[] = next(args);
        const [data, character] = args as [ServerChatRoomMessage, Character];
        if (!settings.roomMessages.memberNumbers) return substitutions;
        if (!data || !ENTER_LEAVE.includes(data.Content)) return substitutions;
        const number = character?.MemberNumber;
        if (typeof number !== "number") return substitutions;

        const tag = `#${number}`;
        return substitutions.map((s) =>
            s[0] === "SourceCharacter" && !s[1].includes(tag) ? ([s[0], `${s[1]} ${tag}`, ...s.slice(2)] as CommonSubtituteSubstitution) : s,
        );
    });
}
