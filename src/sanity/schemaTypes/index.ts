import { article } from "./article";
import { person } from "./person";
import { medicineGuide, myth, qanda, video } from "./others";
import { callout, reference, review } from "./shared";

export const schemaTypes = [article, video, myth, medicineGuide, qanda, person, reference, review, callout];
