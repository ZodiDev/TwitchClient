
interface CompletionState {
    active: boolean;
    index: number;
    originalWord: string;
    matches: string[];
}

interface TabCompletionResult {
    newValue: string;
    newCursorPos: number; // Not strictly used if we just set value, but good for robust impl
    newState: CompletionState;
}

export const handleTabCompletion = (
    inputValue: string,
    cursorPos: number,
    availableEmotes: string[], // codes
    currentState: CompletionState
): TabCompletionResult => {
    // 1. Identify the word at the cursor or immediately before it
    // We want to complete the word ending at cursorPos.
    
    // If we are already cycling, reuse the original word
    let wordToComplete = currentState.active ? currentState.originalWord : "";
    let wordStart = -1;
    // let wordEnd = cursorPos; // Unused

    if (!currentState.active) {
        // Find the word boundary before cursor
        const textBeforeCursor = inputValue.slice(0, cursorPos);
        const lastSpaceIndex = textBeforeCursor.lastIndexOf(' ');
        
        // Word starts after the last space, or at 0 if no space
        wordStart = lastSpaceIndex + 1;
        wordToComplete = textBeforeCursor.slice(wordStart);
        
        // If the word is empty (user hit tab on space or empty string), do nothing or generic behavior
        if (!wordToComplete) {
            return {
                newValue: inputValue,
                newCursorPos: cursorPos,
                newState: { ...currentState, active: false }
            };
        }
    }

    // 2. Find matches if starting new completion
    let matches = currentState.active ? currentState.matches : [];
    
    if (!currentState.active) {
        const lowerWord = wordToComplete.toLowerCase();
        matches = availableEmotes.filter(code => code.toLowerCase().startsWith(lowerWord));
        
        // Sort matches: shortest first, then alphabetical? Or just alphabetical?
        // User requested: "po" -> "pog", then "poi"
        // Alphabetical seems standard.
        matches.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
        
        if (matches.length === 0) {
             return {
                newValue: inputValue,
                newCursorPos: cursorPos,
                newState: { ...currentState, active: false }
            };
        }
    }

    // 3. Select next match
    let nextIndex = 0;
    if (currentState.active) {
        nextIndex = (currentState.index + 1) % matches.length;
    }

    const selectedMatch = matches[nextIndex];

    // 4. Construct new value
    // We need to replace the 'originalWord' at 'wordStart' with 'selectedMatch'
    
    // Re-calculate wordStart if we are active, because we might have already changed the input length
    // Actually, it's safer to reconstruct from the split of the *current* input if we weren't tracking positions rigidly.
    // BUT, the simplest way for cycling is:
    // If active, we replaced "originalWord" with "matches[prevIndex]". 
    // So the current input looks like: "Prefix " + "Match[prev]" + " Suffix"
    // We want: "Prefix " + "Match[next]" + " Suffix"
    
    // However, tracking exact string indices can be brittle if user types elsewhere.
    // Assumption: User only pressed Tab.
    
    // Let's refine the replacement logic.
    // If not active, we replace wordToComplete.
    // If active, we replace matches[currentState.index].
    
    let prefix = "";
    let suffix = inputValue.slice(cursorPos);
    
    if (!currentState.active) {
         // Valid new start
         prefix = inputValue.slice(0, cursorPos - wordToComplete.length);
    } else {
         // We are effectively at the end of the inserted match?
         // This depends on where the cursor ends up. Usually at end of inserted word.
         const prevMatch = matches[currentState.index];
         prefix = inputValue.slice(0, cursorPos - prevMatch.length);
    }

    const newValue = prefix + selectedMatch + suffix;
    
    // New cursor position: at the end of the inserted match
    const newCursorPos = prefix.length + selectedMatch.length;

    return {
        newValue,
        newCursorPos,
        newState: {
            active: true,
            index: nextIndex,
            originalWord: wordToComplete,
            matches
        }
    };
};
