/** One message about a loan, as its line says it. */
export interface LoanMessage {
	id: string;
	/** What was sent and what became of it, for example "Reminder sent yesterday". */
	sentence: string;
	/** Set when it did not arrive. The sentence says so too. */
	isFailed: boolean;
}
