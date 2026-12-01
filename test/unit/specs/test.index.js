import api, { all, at, byIndex, byName, byType, randomize, size } from '../../../index.js';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const entry = fileURLToPath(new URL('../../../index.js', import.meta.url));

const constant = (value) => () => value;

describe('Working properly', () => {
    describe('module exports', () => {
        it('should expose named exports', () => {
            expect(all).toBe(api.all);
            expect(at).toBe(api.at);
            expect(byIndex).toBe(api.byIndex);
            expect(byName).toBe(api.byName);
            expect(byType).toBe(api.byType);
            expect(randomize).toBe(api.randomize);
            expect(size).toBe(api.size);
        });

        it('should work with require()', () => {
            // A real Node process: Jest's ESM runtime has no require(esm).
            const script = 'const pokemon = require(process.argv[1]);' +
                'console.log(pokemon.all().length, pokemon.byName("Pikachu").index);';
            const output = execFileSync(process.execPath, ['-e', script, entry], {
                encoding: 'utf-8'
            });
            expect(output.trim()).toEqual('809 25');
        });
    });

    describe('property all', () => {
        it('should by an array of creatures', () => {
            expect(api.all()).toEqual(expect.any(Array));
            expect(api.all().length).toEqual(api.size());
            expect(api.all()[5]).toEqual(api.at(6));
            expect(api.all()[5]).toEqual(api.byIndex(6));
        });

        it('should return a copy of the list', () => {
            api.all().length = 0;
            expect(api.all().length).toEqual(809);
        });
    });

    describe('method: byIndex/at', () => {
        it('is alias for byIndex method', () => {
            expect(api.at).toBe(api.byIndex);
        });

        it('should have error handling', () => {
            expect(api.at(0)).toEqual(undefined);
            expect(api.at(-1)).toEqual(undefined);
            expect(api.at(9182319824)).toEqual(undefined);
            expect(api.at(null)).toEqual(undefined);
            expect(api.at('a')).toEqual(undefined);
        });

        it('should returns right creature', () => {
            let pokemon = api.at(6);
            expect(pokemon.name).toEqual('Charizard');
            expect(pokemon.index).toEqual(6);
            pokemon = api.at(151);
            expect(pokemon.name).toEqual('Mew');
            expect(pokemon.index).toEqual(151);
            pokemon = api.at(333);
            expect(pokemon.name).toEqual('Swablu');
            expect(pokemon.index).toEqual(333);
        });

        it('should follow the National Pokédex numbers', () => {
            expect(api.at(83).name).toEqual("Farfetch'd");
            expect(api.at(386).name).toEqual('Deoxys');
            expect(api.at(387).name).toEqual('Turtwig');
            expect(api.at(493).name).toEqual('Arceus');
            expect(api.at(494).name).toEqual('Victini');
            expect(api.at(649).name).toEqual('Genesect');
            expect(api.at(722).name).toEqual('Rowlet');
            expect(api.at(809).name).toEqual('Melmetal');
            expect(api.at(810)).toEqual(undefined);
        });

        it('should not contain duplicated Pokémons', () => {
            const names = api.all().map((pokemon) => pokemon.name);
            expect(new Set(names).size).toEqual(names.length);
        });
    });

    describe('method: byName', () => {
        it('should return undefined when cannot find', () => {
            expect(api.byName('xxx')).toEqual(undefined);
        });

        it('should get Pokémon by its name', () => {
            const pokemon = api.byName('Charizard');
            expect(pokemon).toBe(api.byIndex(6));
            expect(pokemon.index).toEqual(6);
        });

        it('should ignore letter case', () => {
            expect(api.byName('pikachu').index).toEqual(25);
            expect(api.byName('PIKACHU').index).toEqual(25);
        });
    });

    describe('method: byType', () => {
        it('should return empty list when any Pokémon have passed type', () => {
            expect(api.byType('asd')).toEqual([]);
        });

        it('should returns list of Pokémons with passed type', () => {
            const pokemons = api.byType('Fire');
            expect(pokemons).toContain(api.at(6));
            expect(pokemons[0].index).toEqual(4);
        });

        it('should ignore letter case', () => {
            expect(api.byType('fire')).toEqual(api.byType('Fire'));
        });
    });

    describe('method: randomize', () => {
        it('should random between first and last', () => {
            Math.random = constant(0);

            const firstCreature = api.randomize();
            expect(firstCreature.name).toEqual('Bulbasaur');

            Math.random = constant(0.9999999);

            const lastCreature = api.randomize();
            expect(lastCreature.name).toEqual('Melmetal');
        });
    });

    describe('method: size', () => {
        it('should return number of items', () => {
            expect(api.size()).toEqual(expect.any(Number));
            expect(api.size()).toEqual(809); // generations 1-7
        });
    });
});
