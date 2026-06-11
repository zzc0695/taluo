import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  window.localStorage.clear();
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok: true,
      json: async () => ({
        source: "fallback",
        result: {
          summary: "固定牌义摘要",
          overview: "固定牌义概览",
          advice: ["建议一", "建议二"],
          cards: [],
          caution: "仅供娱乐和自我反思。"
        }
      })
    }))
  );
});

describe("App", () => {
  it("validates empty question", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "推荐牌阵" }));

    expect(screen.getByText("请先输入一个你想探索的问题。")).toBeInTheDocument();
  });

  it("shows recommendation and allows manual spread switching", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("你的问题"), "我和伴侣最近怎么沟通？");
    await user.click(screen.getByRole("button", { name: "推荐牌阵" }));

    expect(screen.getByRole("heading", { name: "关系牌阵" })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("牌阵"), "choice-advice");
    expect(screen.getByRole("heading", { name: "选择建议牌阵" })).toBeInTheDocument();
  });

  it("draws cards sequentially before showing result", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("你的问题"), "今天给我一个提醒");
    await user.click(screen.getByRole("button", { name: "推荐牌阵" }));
    await user.click(screen.getByRole("button", { name: "开始洗牌" }));
    await screen.findByRole("button", { name: "抽取下一张" });

    await user.click(screen.getByRole("button", { name: "抽取下一张" }));
    expect(screen.getByTestId("focused-card")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "生成解读" })).not.toBeInTheDocument();

    await waitFor(() => expect(screen.getByRole("button", { name: "生成解读" })).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "生成解读" }));

    await waitFor(() => expect(screen.getByText("固定牌义摘要")).toBeInTheDocument());
  });

  it("saves and opens a reading from history", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText("你的问题"), "今天给我一个提醒");
    await user.click(screen.getByRole("button", { name: "推荐牌阵" }));
    await user.click(screen.getByRole("button", { name: "开始洗牌" }));
    await screen.findByRole("button", { name: "抽取下一张" });
    await user.click(screen.getByRole("button", { name: "抽取下一张" }));
    await user.click(await screen.findByRole("button", { name: "生成解读" }));
    await screen.findByText("固定牌义摘要");
    await user.click(screen.getByRole("button", { name: "保存本次解读" }));
    await user.click(screen.getByRole("button", { name: "近期记录" }));

    expect(screen.getByText("今天给我一个提醒")).toBeInTheDocument();
  });
});
