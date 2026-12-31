// 256 short words, so one random byte chooses one word. Keep the number when you change them.
const words =
  "acorn amber angle apron arrow atlas attic badge baker basin beach beacon beam bell bench berry bird blade blanket block bloom board boat bolt bonus book boot bottle bowl box branch brass bread brick bridge broom brush bucket button cabin cable cactus camel candle canoe canvas canyon carpet castle cedar chair chalk cherry circle cliff clock cloud clover coast cobalt comet compass copper coral corner cotton crane crater crayon creek cricket curtain daisy desert desk dial door dove drawer drum dune eagle earth easel echo elbow ember engine envelope fabric falcon feather fence fern field flag flame flask flute fog forest fork fossil fountain fox frame garden garlic gate ginkgo glacier glass globe glove granite grape gravel hammer harbor hazel hedge helmet heron hill hinge honey hook horizon igloo indigo island ivory ivy jacket jar jigsaw jungle kayak kettle key kite knot ladder lagoon lake lamp lantern lark lava leaf lemon lens level lily linen lizard locket loom magnet mango maple marble marsh meadow melon metal meteor mint mirror mitten moss mountain mural nail needle nest north nutmeg oak oasis ocean olive onyx orbit orchid otter oven paddle paint paper parcel pasta path pearl pebble pencil piano pillow pine pixel planet plum pocket pond poplar prism puzzle quartz quilt radar radish rain raven ribbon ridge river robin rocket roof rope ruler saddle sail salt sand satin scarf shell shelf slate sofa spark spiral spoon stamp stone storm straw stream sugar summit table teapot tent thread ticket tiger tile timber toast torch tower trail tulip tunnel turtle".split(
    " ",
  );

/** Five random words with a dash between them. People can read them, type them and remember them. */
export function suggestPassword() {
  // Not Math.random, because its next number can be guessed.
  return Array.from(crypto.getRandomValues(new Uint8Array(5)), (byte) => words[byte]).join("-");
}
