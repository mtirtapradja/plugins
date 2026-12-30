#!/bin/bash

# Ralph Loop Stop hook for Antigravity.
# Reads Antigravity Stop hook JSON on stdin and emits {"decision": "continue", "reason": "..."}
# to iterate, or {} to allow the agent to stop.

set -euo pipefail

HOOK_INPUT=$(cat)

# Resolve workspace directory from Antigravity Stop payload
PROJECT_DIR=$(echo "$HOOK_INPUT" | jq -r '.cwd // .workspacePaths[0] // empty')
if [[ -z "$PROJECT_DIR" ]]; then
  PROJECT_DIR="."
fi

# Support both .agents/ralph (Antigravity) and .cursor/ralph (legacy)
if [[ -f "$PROJECT_DIR/.agents/ralph/scratchpad.md" ]]; then
  RALPH_DIR="$PROJECT_DIR/.agents/ralph"
elif [[ -f "$PROJECT_DIR/.cursor/ralph/scratchpad.md" ]]; then
  RALPH_DIR="$PROJECT_DIR/.cursor/ralph"
else
  echo '{}'
  exit 0
fi

STATE_FILE="$RALPH_DIR/scratchpad.md"
DONE_FLAG="$RALPH_DIR/done"

# Do not continue if user canceled or execution errored
TERMINATION_REASON=$(echo "$HOOK_INPUT" | jq -r '.terminationReason // empty')
if [[ "$TERMINATION_REASON" = "USER_CANCELED" ]] || [[ "$TERMINATION_REASON" = "ERROR" ]]; then
  echo '{}'
  exit 0
fi

# Parse state file frontmatter
FRONTMATTER=$(sed -n '/^---$/,/^---$/{ /^---$/d; p; }' "$STATE_FILE")
ITERATION=$(echo "$FRONTMATTER" | grep '^iteration:' | sed 's/iteration: *//')
MAX_ITERATIONS=$(echo "$FRONTMATTER" | grep '^max_iterations:' | sed 's/max_iterations: *//')
COMPLETION_PROMISE=$(echo "$FRONTMATTER" | grep '^completion_promise:' | sed 's/completion_promise: *//' | sed 's/^"\(.*\)"$/\1/')

# Validate numeric fields
if [[ ! "$ITERATION" =~ ^[0-9]+$ ]] || [[ ! "$MAX_ITERATIONS" =~ ^[0-9]+$ ]]; then
  echo "Ralph loop: state file corrupted. Stopping." >&2
  rm -f "$STATE_FILE" "$DONE_FLAG"
  echo '{}'
  exit 0
fi

# Check done flag
if [[ -f "$DONE_FLAG" ]]; then
  echo "Ralph loop: completion promise fulfilled at iteration $ITERATION." >&2
  rm -f "$STATE_FILE" "$DONE_FLAG"
  echo '{}'
  exit 0
fi

# Check transcript for <promise>COMPLETION_PROMISE</promise>
TRANSCRIPT_PATH=$(echo "$HOOK_INPUT" | jq -r '.transcriptPath // empty')
if [[ "$COMPLETION_PROMISE" != "null" ]] && [[ -n "$COMPLETION_PROMISE" ]] && [[ -n "$TRANSCRIPT_PATH" ]] && [[ -f "$TRANSCRIPT_PATH" ]]; then
  if grep -Fq "<promise>${COMPLETION_PROMISE}</promise>" "$TRANSCRIPT_PATH"; then
    echo "Ralph loop: completion promise fulfilled at iteration $ITERATION." >&2
    rm -f "$STATE_FILE" "$DONE_FLAG"
    echo '{}'
    exit 0
  fi
fi

# Check max iterations
if [[ $MAX_ITERATIONS -gt 0 ]] && [[ $ITERATION -ge $MAX_ITERATIONS ]]; then
  echo "Ralph loop: max iterations ($MAX_ITERATIONS) reached." >&2
  rm -f "$STATE_FILE" "$DONE_FLAG"
  echo '{}'
  exit 0
fi

# Extract prompt text (everything after the closing --- in frontmatter)
PROMPT_TEXT=$(awk '/^---$/{i++; next} i>=2' "$STATE_FILE")
if [[ -z "$PROMPT_TEXT" ]]; then
  echo "Ralph loop: no prompt text found in state file. Stopping." >&2
  rm -f "$STATE_FILE" "$DONE_FLAG"
  echo '{}'
  exit 0
fi

# Increment iteration
NEXT_ITERATION=$((ITERATION + 1))
TEMP_FILE="${STATE_FILE}.tmp.$$"
sed "s/^iteration: .*/iteration: $NEXT_ITERATION/" "$STATE_FILE" > "$TEMP_FILE"
mv "$TEMP_FILE" "$STATE_FILE"

if [[ "$COMPLETION_PROMISE" != "null" ]] && [[ -n "$COMPLETION_PROMISE" ]]; then
  HEADER="[Ralph loop iteration $NEXT_ITERATION. To complete: output <promise>$COMPLETION_PROMISE</promise> ONLY when genuinely true.]"
else
  HEADER="[Ralph loop iteration $NEXT_ITERATION.]"
fi

FOLLOWUP="$HEADER

$PROMPT_TEXT"

jq -n --arg reason "$FOLLOWUP" '{"decision": "continue", "reason": $reason}'
exit 0
