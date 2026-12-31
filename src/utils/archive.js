// Archive markers of The Library (the Norse Targa Plateau). They lie on the Depth Track during an Adventure.
// When it is over, every 5 of them become 1 Library Knowledge, which the campaign keeps.
export const archiveOf = (state) => Math.max(0, Number(state?.archive) || 0);
/** Library Knowledge now. After an Adventure its markers are already counted in. */
export const knowledgeOf = (state) => Math.max(0, Number(state?.libraryKnowledge) || 0) + (state?.active ? 0 : Math.floor(archiveOf(state) / 5));
