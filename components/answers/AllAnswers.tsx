import { EMPTY_ANSWERS } from "@/constants/states";
import { getAnswers } from "@/lib/actions/answer.action";

import AnswerCard from "../cards/AnswerCard";
import DataRenderer from "../DataRenderer";

const AllAnswers = async ({ questionId }: { questionId: string }) => {
  const { data, success, error } = await getAnswers({ questionId, page: 1, pageSize: 10, filter: "latest" });
  const totalAnswers = data?.totalAnswers ?? 0;

  return (
    <div className="mt-11">
      <div className="flex items-center justify-between">
        <h3 className="primary-text-gradient">
          {totalAnswers} {totalAnswers === 1 ? "Answer" : "Answers"}
        </h3>
        <p>Filters</p>
      </div>

      <DataRenderer
        data={data?.answers}
        error={error}
        success={success}
        empty={EMPTY_ANSWERS}
        render={(answers) => answers.map((answer) => <AnswerCard key={answer._id} {...answer} />)}
      />
    </div>
  );
};

export default AllAnswers;
