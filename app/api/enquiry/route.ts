import {NextResponse} from "next/server";
export async function POST(){return NextResponse.json({error:"Live intake disabled pending privacy approval"},{status:403});}