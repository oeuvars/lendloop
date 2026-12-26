import type { PhotoProblem } from "./types";

/** A picture that could not be read or sent. */
export class PhotoFailure extends Error {
	readonly problem: PhotoProblem;

	constructor(problem: PhotoProblem) {
		super(problem);
		this.name = "PhotoFailure";
		this.problem = problem;
	}
}
