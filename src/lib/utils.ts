const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaNumber(n: number): string {
  return n
    .toString()
    .split("")
    .map((d) => {
      const num = parseInt(d);
      return isNaN(num) ? d : banglaDigits[num];
    })
    .join("");
}

export interface CenterWithVotes {
  id: number;
  position: number;
  name: string;
  total_voter: number;
  candidate1_votes: number;
  candidate2_votes: number;
}

export interface Summary {
  total_centers: number;
  result_found: number;
  result_not_found: number;
  candidate1_total: number;
  candidate2_total: number;
}

export interface VoteData {
  centers: CenterWithVotes[];
  summary: Summary;
}

export type WsMessage =
  | {
      type: "vote_update";
      centerId: number;
      candidate1_votes: number;
      candidate2_votes: number;
    }
  | {
      type: "settings_update";
      result_found: number;
    }
  | {
      type: "full_refresh";
      data: VoteData;
    };
