import * as v from 'valibot';
export const AuthSchema = v.object({
	id: v.pipe(v.string(), v.nonEmpty()),
	userId: v.pipe(v.string(), v.nonEmpty()),
	secretHash: v.instance(Uint8Array<ArrayBufferLike>),
	tokenLastVerifiedAt: v.date(),
	createdAt: v.date()
});
