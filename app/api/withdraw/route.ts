import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();

  return NextResponse.json({
    id: "123",
    status: "pending",
    targetAmount: body.targetAmount,
    recipientAddress: body.recipientAddress,
  });
}
