import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSubscription } from "@/contexts/SubscriptionContext";
import { flushPendingCompletions } from "@/lib/lessons/saveProgress";

/** The lessons this member has finished. Empty while signed out. */
export function useLearningProgress() {
  const { userId } = useSubscription();
  const [completed, setCompleted] = useState<string[]>([]);
  const [quizzes, setQuizzes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setCompleted([]);
      setQuizzes([]);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    // Any lesson that couldn't be saved earlier gets another try first.
    flushPendingCompletions()
      .then(() => supabase.from("lesson_progress").select("lesson_id, quiz_completed").eq("user_id", userId).eq("completed", true))
      .then(({ data }) => {
        if (!active) return;
        const rows = (data ?? []) as { lesson_id: string; quiz_completed: boolean | null }[];
        setCompleted(rows.map((row) => row.lesson_id));
        setQuizzes(rows.filter((row) => row.quiz_completed).map((row) => row.lesson_id));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  return { completed, quizzes, loading };
}
