# LAYIA RFC 0010: Routes

**English** | [日本語](../ja/0010-routes.md)

- Status: Implemented
- Created: 2026-12-28
- Format version: 0
- Discussion: https://github.com/funmary-app/layia/pull/21
- Supersedes: none
- Superseded by: none

## Summary

This RFC defines which ways lead through a building, so that every program finds the same ones. They follow from the doors and from the new key `pass`, which connects a room such as stairs with the same room on other floors, and closes a door or a room or limits it to one direction. A new statement `route` names a route that the author recommends.

## Motivation

"How do I get there?" is the question that a guide map is made for. With the doors of [RFC 0009](./0009-doors-and-windows.md), most of the answer is already in the file. What is missing is how floors are connected, and where a door or a room does not let people through. If each program guessed this, one would send visitors up a down escalator and another through the air above a hall.

Some routes do not follow from the building at all. A museum has an order in which an exhibition is meant to be seen, and a hospital may want visitors to take a certain way. Only the author knows these.

## Guide

A program can find a way if the rooms have doors, and if the stairs have the same ID on every floor and say that they lead up and down:

```text
floor 1,2 {
  row at 0,0 each 4x4 .office { [{floor}01..{floor}04] { door at 2,4 } }
  [Stairs] #stairs at 16,0 2x4 .stairs {
    pass: "up", "down"
    door at 1,4
  }
  [Corridor] #corridor at 0,4 18x2 .corridor
}
```

The corridor has the same ID on both floors as well. It has no `pass`, so nobody gets from one corridor to the other without the stairs.

`pass` also marks what is closed or leads in one direction:

```text
[Exit gate] at 0,0 2x2 { door at 2,1 { pass: "out" } }
[Escalator] #escalator at 4,0 2x6 { pass: "up" }
[Lecture hall] at 8,0 8x6 { pass: "none" }
```

People can only leave the exit gate through its door, and the escalator only goes up. Visitors can go to the lecture hall, but no way leads through it to somewhere else.

A route has a name and a list of stops. A stop is a floor and an ID:

```text
route [Highlights] 1#lobby #sculptures #stairs 2#stairs #paintings .tour
```

The floor only has to be written when it changes. Between two stops, the program finds the way. If there is none, a checker reports `route-broken`.

## Specification

This RFC adds the section "Routes" to the [specification](../../spec/en/layia.md), with the key `pass` and the statement `route`. It adds the warning `route-broken` and a second condition to `door-unclear`. In results, a point now has `between`, which says where it is.

### Test cases

The files are in [`tests/routes/`](../../tests/routes). Which ways there are is tested by `route-broken`, in [`tests/warnings/`](../../tests/warnings).

## Design goals

- **Small diffs.** A closed door is one more word on its line. Moving a room does not change the routes that stop there.
- **Little effort to write.** Stairs and elevators need one `pass` each, and most other rooms and doors need none. Floors with the same plan share it. A route lists only the stops, not the corridors and stairs between them.
- **Readable as text.** The stops of a route can be read in order. The IDs only help if they are chosen well.
- **Any building.** Escalators, ticket gates, open halls, and one-way tours can be described without a special statement for each.
- **No dialects.** The specification says where a way can go. It does not say which one is the best, because this depends on the visitor.

## Compatibility

All files keep their meaning, and `pass` and `route` were errors before. In a file with doors, programs can now rely on what these mean for a way through the building. Rooms that share an ID across floors are not connected until they get a `pass`. A checker reports `door-unclear` in one more case, which only concerns the new key.

## Drawbacks

- A room without a door counts as open to the floor around it. If the author forgot the door, a way can lead through a wall. If a corridor is a room and has doors, a room that lacks one cannot be reached from it, and only a `route` shows this.
- If the author forgets the `pass` of the stairs, or writes it on only one of two floors, no way leads from one floor to the other. Only a `route` shows this.
- Everything on a floor that is in no room is one place, so a way can jump between two parts of it that do not touch.
- There are no distances in the rules. A program has to measure them itself, and the result can differ between programs.
- A route needs IDs, so rooms in a run with one statement cannot be stops.
- Opening hours and doors that only staff can use cannot be described, except with kinds or `x-` keys.

## Alternatives

- **Only compute ways, without `route`.** The format would be smaller. The order of an exhibition does not follow from the building, so it would have to be kept somewhere else. The maintainer chose both because some buildings have a tour to show, and because the computed way may not be the one that people should take.
- **Only write routes, without rules for ways.** A program could then only show the routes that the author thought of. A building with 100 rooms has thousands of pairs.
- **Write every room that a route goes through.** This would need no rules, but a new door or a moved staircase would change many routes.
- **Write a route as a line with coordinates.** It could be drawn at once, but it would not follow a room that is moved, and it would not say where it leads.
- **Write the stops one below the other in a block.** A new stop would be a line of its own. Short routes would take several lines, though, and most routes have only a few stops.
- **Let a route start with an ID alone, if only one floor has it.** An ID that is added on another floor would then make the route an error.
- **Tell stairs and open halls apart by their kind.** Any word can be a kind, and no kind has a meaning in the format. A program would have to know the words for stairs in every language.
- **Connect all rooms with the same ID, and close the others with a key.** The first version of this RFC did so, because stairs are more common than open halls. But IDs are also there for routes and links, and a room in a plan that several floors share has the same ID on each of them. A corridor or a meeting room in such a plan would lead through the ceiling, and an ID cannot contain `{floor}` to prevent this. A forgotten key would then give a wrong way without any warning. Now it gives no way.
- **Write `pass: "up-down"` for stairs.** It is shorter. It would be a third word for what `"up"` and `"down"` already say, and `alias` and `allow` also take several values separated by `,`.
- **Use a new key for the floors, such as `climb: "both"`.** It would keep `pass` for closed places only, but there would be one more key to learn.
- **Connect two floors if only one of the rooms has the `pass`.** A mistake on one floor would then go unnoticed, and an escalator could be marked `"up"` on one floor and `"down"` on the other.
- **Use words such as `one-way` instead of `"in"` and `"out"`.** A one-way door needs a direction, and the block it is in already gives one.
- **Treat a room without a door as closed.** A map without any doors would then have no ways at all, and a counter inside a hall would need a door.

## Prior art

- [IMDF](https://docs.ogc.org/cs/20-094/Relationship/index.html) has a feature called `relationship`. It connects two places, directed or undirected, and also describes elevators between floors. LAYIA derives most of this from positions, and `pass` covers the floors and the direction.
- [Simple Indoor Tagging](https://wiki.openstreetmap.org/wiki/Simple_Indoor_Tagging) gives stairs and elevators a list of the levels that they serve. In LAYIA, they appear on each floor with the same ID.
- [ArchLang](https://github.com/ChanMeng666/archlang) has a statement `route` with coordinates, for example for fire engines. The routes in this RFC go from room to room instead.

## Unresolved questions

None.

## Future possibilities

- Ways that lead to another building.
- A warning for rooms that cannot be reached at all.
- A function in the `layia` package that finds the shortest way between two rooms.
