import HomeLayout from "./home-layout";

export default function Home() {
  return (
    <HomeLayout>
      <div className="self-center flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
        <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
          Időpont nyilvántartó
        </h1>
      </div>
    </HomeLayout>
  );
}
