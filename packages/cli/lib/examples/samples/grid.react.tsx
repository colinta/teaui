import React from 'react'
import {Grid, run, Text} from '@teaui/react'

function App() {
  return (
    <Grid width={36} height={12}>
      <Grid.Columns>
        <Grid.Column />
        <Grid.Column align="right" />
        <Grid.Column width="fill" />
      </Grid.Columns>
      <Grid.Row type="header">
        <Text>Fruit</Text>
        <Text>Qty</Text>
        <Text>Note</Text>
      </Grid.Row>
      <Grid.Row>
        <Text>Apples</Text>
        <Text>3</Text>
        <Text>fresh</Text>
      </Grid.Row>
      <Grid.Row>
        <Text>Bananas</Text>
        <Text>12</Text>
        <Text>ripe</Text>
      </Grid.Row>
      <Grid.Row>
        <Text>Cherries</Text>
        <Text>40</Text>
      </Grid.Row>
      <Grid.Row type="header">
        <Text>Total</Text>
        <Text>55</Text>
      </Grid.Row>
      <Text>Cherries are out of stock.</Text>
    </Grid>
  )
}

await run(<App />)
