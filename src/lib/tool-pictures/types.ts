import type { ToolRender } from "@/lib/renders/types";
import type { ToolPhoto, ToolSummary } from "../../../shared/types";

/** What a picture is chosen for. */
export type PicturedTool = Pick<ToolSummary, "name" | "photo">;

/** What stands for a tool: its lender's photo or the studio render of its name. */
export type ChosenPicture = { kind: "photo"; photo: ToolPhoto } | { kind: "render"; render: ToolRender };
