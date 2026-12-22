"use server";

import { Types } from "mongoose";
import { revalidatePath } from "next/cache";

import ROUTES from "@/constants/routes";
import { Collection, Question, Tag, User } from "@/database";

import action from "../handlers/action";
import handleError from "../handlers/error";
import { UnauthorizedError } from "../http-errors";
import { CollectionBaseSchema, PaginatedSearchParamsSchema } from "../validations";

export async function toggleSaveQuestion(params: CollectionBaseParams): Promise<ActionResponse<{ saved: boolean }>> {
  const validationResult = await action({
    params,
    schema: CollectionBaseSchema,
    authorize: true,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { questionId } = validationResult.params!;
  const userId = validationResult.session?.user?.id;
  if (!userId || !Types.ObjectId.isValid(userId)) return handleError(new UnauthorizedError()) as ErrorResponse;

  try {
    const question = await Question.findById(questionId);
    if (!question) throw new Error("Question not found");

    const savedQuestion = { question: questionId, author: userId };
    const removed = await Collection.findOneAndDelete(savedQuestion);
    if (!removed) await Collection.create(savedQuestion);

    revalidatePath(ROUTES.QUESTION(questionId));
    revalidatePath(ROUTES.COLLECTION);

    return { success: true, data: { saved: !removed } };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function hasSavedQuestion(params: CollectionBaseParams): Promise<ActionResponse<{ saved: boolean }>> {
  const validationResult = await action({
    params,
    schema: CollectionBaseSchema,
    authorize: true,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const { questionId } = validationResult.params!;
  const userId = validationResult.session?.user?.id;
  if (!userId || !Types.ObjectId.isValid(userId)) return handleError(new UnauthorizedError()) as ErrorResponse;

  try {
    const collection = await Collection.findOne({
      question: questionId,
      author: userId,
    });

    return {
      success: true,
      data: {
        saved: !!collection,
      },
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}

export async function getSavedQuestions(
  params: PaginatedSearchParams
): Promise<ActionResponse<{ collection: Collection[]; isNext: boolean }>> {
  const validationResult = await action({
    params,
    schema: PaginatedSearchParamsSchema,
    authorize: true,
  });

  if (validationResult instanceof Error) {
    return handleError(validationResult) as ErrorResponse;
  }

  const userId = validationResult.session?.user?.id;
  if (!userId || !Types.ObjectId.isValid(userId)) return handleError(new UnauthorizedError()) as ErrorResponse;
  const { page = 1, pageSize = 10, query, filter } = params;
  const limit = Math.min(pageSize, 100);
  const skip = (page - 1) * limit;

  // Date filters refer to when the user saved the question.
  let sort: Record<string, 1 | -1> = { createdAt: -1, _id: -1 };
  if (filter === "oldest") sort = { createdAt: 1, _id: 1 };
  if (filter === "mostvoted") sort = { "question.upvotes": -1, _id: -1 };
  if (filter === "mostviewed") sort = { "question.views": -1, _id: -1 };
  if (filter === "mostanswered") sort = { "question.answers": -1, _id: -1 };

  try {
    const search = query && new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const items = await Collection.aggregate([
      { $match: { author: new Types.ObjectId(userId) } },
      {
        $lookup: {
          from: Question.collection.name,
          localField: "question",
          foreignField: "_id",
          as: "question",
        },
      },
      { $unwind: "$question" },
      ...(search ? [{ $match: { $or: [{ "question.title": search }, { "question.content": search }] } }] : []),
      {
        $lookup: {
          from: User.collection.name,
          localField: "question.author",
          foreignField: "_id",
          pipeline: [{ $project: { name: 1, image: 1 } }],
          as: "question.author",
        },
      },
      { $unwind: "$question.author" },
      { $sort: sort },
      { $skip: skip },
      { $limit: limit + 1 },
      {
        $lookup: {
          from: Tag.collection.name,
          localField: "question.tags",
          foreignField: "_id",
          pipeline: [{ $project: { name: 1 } }],
          as: "question.tags",
        },
      },
    ]);

    return {
      success: true,
      data: {
        collection: JSON.parse(JSON.stringify(items.slice(0, limit))),
        isNext: items.length > limit,
      },
    };
  } catch (error) {
    return handleError(error) as ErrorResponse;
  }
}
