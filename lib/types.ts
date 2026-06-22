export type TeeShot = "fairway" | "miss_left" | "miss_right" | "penalty" | "not_applicable";
export type Gir = "yes" | "no";
export type UpAndDown = "made" | "missed" | "not_applicable";
export type PuttCount = "0" | "1" | "2" | "3+";
export type FirstPutt = "holed" | "short" | "long" | "not_applicable";
export type Commitment = "A" | "B" | "C";
export type Focus = "target_focused" | "swing_thought_present";

export type Course = {
  id: string;
  user_id: string;
  name: string;
  tee_name: string;
  created_at: string;
};

export type CourseHole = {
  id: string;
  course_id: string;
  hole_number: number;
  par: number;
};

export type Round = {
  id: string;
  user_id: string;
  course_id: string | null;
  course_name: string;
  tee_name: string;
  round_date: string;
  status: "in_progress" | "complete";
  created_at: string;
};

export type RoundHole = {
  id: string;
  round_id: string;
  hole_number: number;
  par: number;
  score: number;
  tee_shot: TeeShot;
  gir: Gir;
  up_and_down: UpAndDown;
  putts: PuttCount;
  first_putt: FirstPutt;
  commitment: Commitment;
  focus: Focus;
};

export type CourseWithHoles = Course & {
  course_holes: CourseHole[];
};

export type RoundWithHoles = Round & {
  round_holes: RoundHole[];
};
