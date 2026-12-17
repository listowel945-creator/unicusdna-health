import { article } from "./article";
import { person } from "./person";
import { practiceNote } from "./practiceNote";
import { medicineGuide, myth, qanda, video } from "./others";
import { callout, review, sourceReference } from "./shared";

export const schemaTypes = [article, practiceNote, video, myth, medicineGuide, qanda, person, sourceReference, review, callout];
