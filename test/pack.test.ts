import { describe, expect, it } from "vitest";
import { normalizeQuiz } from "../src/lib/engine";
import { buildResult, createPack, decodeResult, encodeResult, openPack, verifyCode, verifyResult, WrongCodeError } from "../src/lib/pack";

const quiz = normalizeQuiz({
  title: "مسابقة",
  questions: [
    { text: "من بنى الفلك؟", choices: ["نوح", "موسى"], correct: 0, seconds: 10 },
    { text: "Q2", choices: ["a", "b", "c", "d"], correct: 3, seconds: 20 },
  ],
});

describe("contest packs", () => {
  it("round-trips with the right code (case/space-insensitive) and rejects a wrong one", async () => {
    const pack = await createPack(quiz, "K7QH2M");
    expect(pack.data).not.toContain("نوح");
    const opened = await openPack(pack, " k7qh 2m ");
    expect(opened.questions[0].text).toBe("من بنى الفلك؟");
    await expect(openPack(pack, "AAAAAA")).rejects.toBeInstanceOf(WrongCodeError);
  });

  it("verifies results and detects tampering", async () => {
    const pack = await createPack(quiz, "ABC234");
    const answers = [{ choice: 0, elapsedMs: 2000 }, { choice: null, elapsedMs: 0 }];
    const r = buildResult(pack, quiz, "ABC234", "Team St Mark", answers);
    expect(r.score).toBe(900);
    expect(verifyCode(pack.packId, "ABC234", "Team St Mark", 900, r.code)).toBe(true);
    expect(verifyCode(pack.packId, "ABC234", "Team St Mark", 1900, r.code)).toBe(false);

    const decoded = decodeResult(encodeResult(r))!;
    expect(decoded.team).toBe("Team St Mark");
    expect(verifyResult(quiz, pack.packId, "ABC234", decoded).ok).toBe(true);

    const forged = { ...decoded, answers: [{ choice: 0, elapsedMs: 0 }, decoded.answers[1]] };
    const v = verifyResult(quiz, pack.packId, "ABC234", forged);
    expect(v.ok).toBe(false);
    expect(v.recomputedScore).toBe(1000);
  });
});
